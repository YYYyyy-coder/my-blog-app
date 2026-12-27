/**
 * 端到端验证 + 报告截图脚本
 * ------------------------------------------------------------
 * 通过 Edge 无头浏览器与 Chrome DevTools Protocol 驱动真实页面，
 * 覆盖：路由守卫、登录、发文章、编辑、删除、搜索、归档、个人中心、
 * 暗色主题、移动端响应式与注册流程，并保存报告所需截图。
 *
 * 使用前请先执行 `node scripts/seed-mockapi.mjs` 导入云端数据，
 * 启动 `npm run preview`，并以远程调试端口 9222 启动 Edge（见 README）。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT = path.join(ROOT, 'report', 'assets')
fs.mkdirSync(OUT, { recursive: true })

const BASE = 'http://127.0.0.1:4173'
const CDP_HTTP = 'http://127.0.0.1:9222'
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function readEnv() {
  const envPath = path.join(ROOT, '.env')
  if (!fs.existsSync(envPath)) return {}
  const result = {}
  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) return
      const index = trimmed.indexOf('=')
      if (index === -1) return
      result[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim()
    })
  return result
}

const env = readEnv()
const MOCKAPI_BASE_URL = (
  process.env.MOCKAPI_BASE_URL ||
  env.REACT_APP_MOCKAPI_BASE_URL ||
  'https://6b3082f43e2ec0070e9d7ab7.mockapi.io/api/v1'
).replace(/\/+$/, '')
const USERS_RESOURCE =
  process.env.MOCKAPI_USERS_RESOURCE || env.REACT_APP_MOCKAPI_USERS_RESOURCE || 'user'
const POSTS_RESOURCE =
  process.env.MOCKAPI_POSTS_RESOURCE || env.REACT_APP_MOCKAPI_POSTS_RESOURCE || 'posts'

async function apiList(resource) {
  const response = await fetch(`${MOCKAPI_BASE_URL}/${resource}`)
  if (!response.ok) {
    throw new Error(`MockAPI.io GET /${resource} 失败：${response.status}`)
  }
  const data = await response.json()
  return Array.isArray(data) ? data : []
}

async function waitUntil(fn, timeout = 8000, label = '云端条件') {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    try {
      if (await fn()) return true
    } catch {
      /* 云端请求偶发失败，继续重试 */
    }
    await sleep(200)
  }
  throw new Error(`等待超时：${label}`)
}

function assert(condition, message) {
  if (!condition) throw new Error(`断言失败：${message}`)
  console.log(`  ✔ ${message}`)
}

async function createTarget() {
  const response = await fetch(`${CDP_HTTP}/json/new?${encodeURIComponent('about:blank')}`, {
    method: 'PUT',
  })
  if (!response.ok) throw new Error(`创建页面失败：${response.status}`)
  return response.json()
}

class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl
    this.id = 0
    this.pending = new Map()
    this.listeners = new Map()
    this.problems = []
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl)
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true })
      this.ws.addEventListener('error', reject, { once: true })
    })
    this.ws.addEventListener('message', (event) => this.handleMessage(event.data))
    this.ws.addEventListener('close', () => {
      for (const { reject } of this.pending.values()) reject(new Error('CDP 连接已关闭'))
      this.pending.clear()
    })
  }

  handleMessage(raw) {
    const message = JSON.parse(raw)
    if (message.id) {
      const pending = this.pending.get(message.id)
      if (!pending) return
      this.pending.delete(message.id)
      if (message.error) pending.reject(new Error(JSON.stringify(message.error)))
      else pending.resolve(message.result)
      return
    }
    if (message.method === 'Runtime.exceptionThrown') {
      const details = message.params.exceptionDetails
      const text = details.exception?.description || details.text || '未知异常'
      this.problems.push(`EXCEPTION: ${text}`)
      console.error('  [页面异常]', text)
    }
    if (
      message.method === 'Runtime.consoleAPICalled' &&
      ['error', 'warning'].includes(message.params.type)
    ) {
      const text = message.params.args
        .map((arg) => arg.value ?? arg.description ?? '')
        .join(' ')
      if (message.params.type === 'error') this.problems.push(`CONSOLE ERROR: ${text}`)
      console.log(`  [console.${message.params.type}]`, text)
    }
    const callbacks = this.listeners.get(message.method)
    if (callbacks) callbacks.forEach((callback) => callback(message.params))
  }

  send(method, params = {}) {
    const id = ++this.id
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }

  once(method, timeout = 15000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`等待 ${method} 超时`)), timeout)
      const callback = (params) => {
        clearTimeout(timer)
        this.listeners.set(
          method,
          (this.listeners.get(method) || []).filter((item) => item !== callback),
        )
        resolve(params)
      }
      this.listeners.set(method, [...(this.listeners.get(method) || []), callback])
    })
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (result.exceptionDetails) {
      const text =
        result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        '脚本执行失败'
      throw new Error(text)
    }
    return result.result.value
  }

  async waitFor(condition, timeout = 8000, label = '条件') {
    const source =
      typeof condition === 'string' ? condition : `(${condition.toString()})()`
    const start = Date.now()
    while (Date.now() - start < timeout) {
      try {
        if (await this.evaluate(source)) return true
      } catch {
        /* 页面跳转中，忽略 */
      }
      await sleep(150)
    }
    throw new Error(`等待超时：${label}`)
  }

  async navigate(url, waitPath) {
    const loaded = this.once('Page.loadEventFired').catch(() => {})
    await this.send('Page.navigate', { url })
    await loaded
    await this.waitFor(
      () => document.readyState === 'complete' && document.querySelector('#root')?.children.length > 0,
      8000,
      '页面渲染',
    )
    if (waitPath) {
      await this.waitFor(
        new Function(`return location.pathname === ${JSON.stringify(waitPath)}`),
        6000,
        `路由 ${waitPath}`,
      )
    }
    await sleep(600)
  }

  async setViewport(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
      screenWidth: width,
      screenHeight: height,
    })
  }

  async setValue(selector, value) {
    const result = await this.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return 'NOT_FOUND';
      const proto = el.tagName === 'TEXTAREA'
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      el.focus();
      setter.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return 'OK';
    })()`)
    if (result !== 'OK') throw new Error(`找不到输入框：${selector}`)
    await sleep(150)
  }

  async setEditor(html) {
    const result = await this.evaluate(`(() => {
      const el = document.querySelector('.rich-editor-area');
      if (!el) return 'NOT_FOUND';
      el.focus();
      el.innerHTML = ${JSON.stringify(html)};
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return 'OK';
    })()`)
    if (result !== 'OK') throw new Error('找不到富文本编辑器')
    await sleep(200)
  }

  async click(selector) {
    const result = await this.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return 'NOT_FOUND';
      el.click();
      return 'OK';
    })()`)
    if (result !== 'OK') throw new Error(`找不到可点击元素：${selector}`)
    await sleep(300)
  }

  /** 在视口坐标处执行一次真实的鼠标点击（触发 mousedown/click） */
  async clickAt(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
    await this.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x,
      y,
      button: 'left',
      clickCount: 1,
    })
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x,
      y,
      button: 'left',
      clickCount: 1,
    })
    await sleep(250)
  }

  /** 将元素滚动到视口中央后，用真实鼠标事件点击 */
  async realClick(selector) {
    const rect = await this.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`)
    if (!rect) throw new Error(`找不到可见元素：${selector}`)
    await sleep(150)
    await this.clickAt(rect.x, rect.y)
  }

  /** 点击指定下拉框中的某个选项（兼容 Ant Design 6 的 DOM 结构） */
  async chooseOption(selectId, optionText) {
    const expanded = await this.evaluate(`(() => {
      const input = document.querySelector('#' + ${JSON.stringify(selectId)});
      return input?.getAttribute('aria-expanded') === 'true';
    })()`)
    if (!expanded) {
      await this.realClick(
        `.ant-form-item:has(#${selectId}) .ant-select-content`,
      )
      await sleep(450)
    }
    const rect = await this.evaluate(`(() => {
      const options = [...document.querySelectorAll('.ant-select-item-option')];
      const target = options.find(
        (item) => item.offsetParent !== null && item.textContent.includes(${JSON.stringify(optionText)}),
      );
      if (!target) return null;
      target.scrollIntoView({ block: 'nearest' });
      const r = target.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`)
    if (!rect) throw new Error(`下拉框中找不到选项：${optionText}`)
    await sleep(150)
    await this.clickAt(rect.x, rect.y)
    await sleep(300)
  }

  async screenshot(name) {
    await this.evaluate('window.scrollTo(0, 0)')
    await sleep(250)
    const result = await this.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
    })
    const file = path.join(OUT, `${name}.png`)
    fs.writeFileSync(file, Buffer.from(result.data, 'base64'))
    console.log(`  📷 ${name}.png`)
    return file
  }

  async screenshotFull(name) {
    const metrics = await this.send('Page.getLayoutMetrics')
    const { width, height } = metrics.cssContentSize
    const result = await this.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height, scale: 1 },
    })
    const file = path.join(OUT, `${name}.png`)
    fs.writeFileSync(file, Buffer.from(result.data, 'base64'))
    console.log(`  📷 ${name}.png (${Math.round(width)}x${Math.round(height)})`)
    return file
  }
}

async function main() {
  const target = await createTarget()
  const cdp = new CDP(target.webSocketDebuggerUrl)
  await cdp.connect()
  await cdp.send('Runtime.enable')
  await cdp.send('Page.enable')
  await cdp.setViewport(1440, 1100)
  // 强制浅色系统偏好，保证每次截图的初始主题一致
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: 'light' }],
  })

  console.log('1. 首页 + 暗色主题')
  await cdp.navigate(`${BASE}/`)
  await cdp.evaluate('localStorage.clear(); sessionStorage.clear()')
  {
    const reloaded = cdp.once('Page.loadEventFired').catch(() => {})
    await cdp.send('Page.reload')
    await reloaded
  }
  await sleep(1500)
  await cdp.waitFor(() => document.querySelectorAll('.post-card').length > 0, 8000, '文章列表')
  const homeCards = await cdp.evaluate("document.querySelectorAll('.post-card').length")
  assert(homeCards === 6, '首页每页展示 6 篇文章')
  assert(
    (await cdp.evaluate('document.documentElement.dataset.theme')) === 'light',
    '默认使用浅色主题',
  )
  await cdp.screenshot('01-home-light')
  await cdp.click('button[aria-label="切换主题"]')
  await sleep(500)
  const darkMode = await cdp.evaluate('document.documentElement.dataset.theme')
  assert(darkMode === 'dark', '点击按钮可切换到暗色主题')
  await cdp.screenshot('02-home-dark')
  await cdp.click('button[aria-label="切换主题"]')
  await sleep(400)
  assert(
    (await cdp.evaluate('document.documentElement.dataset.theme')) === 'light',
    '可切回浅色主题',
  )

  console.log('2. 路由守卫与登录')
  await cdp.navigate(`${BASE}/write`, '/auth')
  await cdp.waitFor(() => !!document.querySelector('#loginForm_username'), 8000, '登录表单')
  assert(
    (await cdp.evaluate("document.querySelector('.auth-card h2')?.textContent")) === '登录账号',
    '未登录访问写文章页会被重定向到登录页',
  )
  await cdp.screenshot('03-auth')
  await cdp.setValue('#loginForm_username', 'admin')
  await cdp.setValue('#loginForm_password', 'admin123')
  await cdp.click('button[type="submit"]')
  await cdp.waitFor(
    () => location.pathname === '/write' && !!document.querySelector('#title'),
    8000,
    '登录后回到写文章页',
  )
  assert(
    (await cdp.evaluate("localStorage.getItem('my-blog-current-user-local')")) === 'admin',
    '登录状态写入 localStorage',
  )
  assert(
    (await cdp.evaluate("document.querySelector('.user-trigger')?.textContent || ''")).includes('墨小北'),
    '页眉展示当前登录用户',
  )

  console.log('3. 发布富文本文章')
  const title = 'React 实战：构建一个可维护的博客系统'
  const summary = '从组件拆分、状态管理到路由守卫，记录一次完整的博客前端开发过程。'
  await cdp.setValue('#title', title)
  await cdp.setValue('#summary', summary)
  await cdp.chooseOption('category', '前端')
  await cdp.chooseOption('tags', 'React')
  await cdp.chooseOption('tags', 'Hooks')
  await cdp.setEditor(`<h2>为什么选择 React</h2>
<p>React 的组件化思维让页面像积木一样可以被拆分、复用和组合。对于博客系统而言，文章卡片、归档时间线、富文本编辑器都是天然的可复用组件。</p>
<blockquote>好的架构不是一开始就设计出来的，而是在不断重构中逐渐清晰的。</blockquote>
<h2>项目中的实践</h2>
<ul>
<li>使用 <strong>Context API</strong> 管理登录状态与文章数据。</li>
<li>使用 <strong>React Router 7</strong> 的 PrivateRoute 保护写文章、归档与个人中心。</li>
<li>通过 <strong>MockAPI.io</strong> 云端 Mock API 持久化数据，刷新页面后内容不丢失。</li>
<li>通过富文本编辑器发布带格式的文章内容。</li>
</ul>
<h2>下一步计划</h2>
<p>接下来准备继续完善搜索筛选、数据统计图表与移动端适配，让这个博客系统在功能与体验上都更完整。</p>`)
  await sleep(300)
  await cdp.screenshot('04-write')
  await cdp.click('button[type="submit"]')
  await cdp.waitFor(
    () => location.pathname.startsWith('/posts/') && !!document.querySelector('.post-detail-title'),
    8000,
    '发布后进入详情页',
  )
  const postId = await cdp.evaluate("location.pathname.split('/').pop()")
  assert(
    (await cdp.evaluate("document.querySelector('.post-detail-title').textContent")) === title,
    '新文章发布成功并跳转到详情页',
  )
  assert(
    (await cdp.evaluate("document.querySelector('.post-content h2')?.textContent")) === '为什么选择 React',
    '富文本格式（标题、列表等）正常渲染',
  )
  await waitUntil(
    async () => (await apiList(POSTS_RESOURCE)).length === 13,
    8000,
    '云端文章数量变为 13',
  )
  assert(true, '文章数据已写入 MockAPI.io 云端')
  await sleep(2800) // 等待成功提示消失，截图更干净
  await cdp.screenshot('05-post-detail')

  console.log('4. 搜索与筛选')
  await cdp.navigate(`${BASE}/`)
  await cdp.waitFor(
    () => !!document.querySelector('input[placeholder*="搜索标题"]'),
    8000,
    '首页搜索框',
  )
  await cdp.setValue('input[placeholder*="搜索标题"]', 'React')
  await cdp.click('.ant-input-search-btn')
  await cdp.waitFor(
    () => document.querySelectorAll('.post-card').length > 0 && location.search.includes('q=React'),
    8000,
    '搜索结果',
  )
  const searchCards = await cdp.evaluate("document.querySelectorAll('.post-card').length")
  const highlightCount = await cdp.evaluate("document.querySelectorAll('.search-highlight').length")
  assert(searchCards > 0, `搜索关键字返回 ${searchCards} 篇文章`)
  assert(highlightCount > 0, '搜索关键字命中高亮')
  await cdp.screenshot('06-home-search')

  console.log('5. 归档与图表')
  await cdp.navigate(`${BASE}/archive`)
  await cdp.waitFor(
    () => document.querySelectorAll('.recharts-responsive-container').length >= 2,
    8000,
    '图表渲染',
  )
  await sleep(1200)
  const archiveText = await cdp.evaluate('document.body.innerText')
  assert(archiveText.includes('2026 年'), '归档按年份分组展示')
  assert(archiveText.includes('每月文章发布量'), '图表卡片正常展示')
  await cdp.screenshot('07-archive')

  console.log('6. 个人中心与资料编辑')
  await cdp.navigate(`${BASE}/about`)
  await cdp.waitFor(() => !!document.querySelector('#name'), 8000, '个人资料表单')
  const profileName = await cdp.evaluate("document.querySelector('#name').value")
  assert(profileName === '墨小北', '个人中心回填当前用户资料')
  await cdp.screenshot('08-about')
  const newIntro = '前端工程师 / 热爱写作与开源的终身学习者'
  await cdp.setValue('#intro', newIntro)
  await cdp.click('button[type="submit"]')
  await waitUntil(
    async () => {
      const users = await apiList(USERS_RESOURCE)
      const admin = users.find((item) => item.username === 'admin')
      return admin?.profile?.intro === newIntro || admin?.intro === newIntro
    },
    8000,
    '个人资料写入 MockAPI.io',
  )
  assert(true, '个人资料修改后已写入 MockAPI.io 云端')

  console.log('7. 编辑与删除文章')
  await cdp.navigate(`${BASE}/edit/${postId}`)
  await cdp.waitFor(
    `document.querySelector('#title')?.value === ${JSON.stringify(title)}`,
    8000,
    '编辑页回填',
  )
  await cdp.setValue('#title', `${title}（修订版）`)
  await cdp.click('button[type="submit"]')
  await cdp.waitFor(
    `location.pathname === ${JSON.stringify(`/posts/${postId}`)} && !!document.querySelector('.post-detail-title')`,
    8000,
    '保存修改',
  )
  assert(
    (await cdp.evaluate("document.querySelector('.post-detail-title').textContent")).includes('修订版'),
    '文章编辑后标题更新',
  )
  const deleteTriggered = await cdp.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button')].find((item) => item.textContent.includes('删除文章'));
    if (!btn) return 'NOT_FOUND';
    btn.click();
    return 'OK';
  })()`)
  assert(deleteTriggered === 'OK', '详情页存在删除按钮')
  await sleep(500)
  const confirmed = await cdp.evaluate(`(() => {
    const btn = [...document.querySelectorAll('.ant-popover button')].find(
      (item) => item.offsetParent !== null && item.textContent.replace(/\\s+/g, '') === '删除',
    );
    if (!btn) return 'NOT_FOUND';
    btn.click();
    return 'OK';
  })()`)
  assert(confirmed === 'OK', '删除确认弹层可点击')
  await cdp.waitFor(() => location.pathname === '/', 8000, '删除后回到首页')
  await waitUntil(
    async () => (await apiList(POSTS_RESOURCE)).length === 12,
    8000,
    '云端文章数量恢复为 12',
  )
  assert(true, '删除文章后 MockAPI.io 云端数据同步更新')

  console.log('8. 404 页面')
  await cdp.navigate(`${BASE}/this-page-does-not-exist`)
  await cdp.waitFor(
    () => document.body.innerText.includes('404'),
    8000,
    '404 页面',
  )
  const notFoundText = await cdp.evaluate('document.body.innerText')
  assert(notFoundText.includes('404'), '未知路由展示 404 页面')
  await cdp.screenshot('09-not-found')

  console.log('9. 移动端响应式')
  await cdp.setViewport(390, 844, true)
  await cdp.navigate(`${BASE}/`)
  await cdp.waitFor(() => document.querySelectorAll('.post-card').length > 0, 8000, '移动端首页')
  await cdp.screenshot('10-mobile-home')
  await cdp.click('.mobile-menu-btn')
  await sleep(600)
  assert(
    (await cdp.evaluate("!!document.querySelector('.ant-drawer-open')")),
    '移动端抽屉菜单可以打开',
  )
  await cdp.screenshot('11-mobile-drawer')
  await cdp.click('.ant-drawer-close')
  await sleep(400)
  await cdp.setViewport(1440, 1100)

  console.log('10. 退出登录与注册流程')
  await cdp.navigate(`${BASE}/`)
  await cdp.waitFor(() => !!document.querySelector('.user-trigger'), 8000, '用户菜单')
  await cdp.click('.user-trigger')
  await sleep(400)
  const logoutClicked = await cdp.evaluate(`(() => {
    const item = [...document.querySelectorAll('.ant-dropdown-menu-item')].find(
      (node) => node.offsetParent !== null && node.textContent.includes('退出登录'),
    );
    if (!item) return 'NOT_FOUND';
    item.click();
    return 'OK';
  })()`)
  assert(logoutClicked === 'OK', '用户下拉菜单提供退出登录')
  await sleep(600)
  assert(
    !(await cdp.evaluate("localStorage.getItem('my-blog-current-user-local')")),
    '退出登录后清除持久化状态',
  )
  await cdp.navigate(`${BASE}/auth`)
  await cdp.waitFor(() => !!document.querySelector('.auth-card'), 8000, '登录卡片')
  await sleep(400)
  await cdp.evaluate(`(() => {
    const item = [...document.querySelectorAll('.ant-segmented-item')].find(
      (node) => node.textContent.trim() === '注册',
    );
    item?.click();
  })()`)
  await cdp.waitFor(
    () => !!document.querySelector('#registerForm_username'),
    8000,
    '注册表单',
  )
  const testUsername = `tester_${Date.now()}`
  await cdp.setValue('#registerForm_username', testUsername)
  await cdp.setValue('#registerForm_nickname', '测试同学')
  await cdp.setValue('#registerForm_password', 'abc123456')
  await cdp.setValue('#registerForm_confirm', 'abc123456')
  await cdp.click('button[type="submit"]')
  await cdp.waitFor(() => location.pathname === '/', 8000, '注册后进入首页')
  await waitUntil(
    async () => {
      const users = await apiList(USERS_RESOURCE)
      return users.some((item) => item.username === testUsername)
    },
    8000,
    '新用户写入 MockAPI.io',
  )
  assert(true, '新用户注册成功并写入 MockAPI.io 云端')
  console.log(`  ℹ 测试账号：${testUsername}（当前 user 资源不支持 DELETE，会保留在云端）`)
  await cdp.waitFor(
    () => document.querySelectorAll('.post-card').length > 0,
    8000,
    '注册后首页文章',
  )
  await cdp.screenshot('12-home-registered')

  console.log('\n全部验证通过 ✅')
  if (cdp.problems.length) {
    console.log('页面异常/控制台错误：')
    cdp.problems.forEach((item) => console.log(' -', item))
  } else {
    console.log('未捕获到页面异常或控制台错误。')
  }
  console.log(`截图目录：${OUT}`)
  await cdp.send('Browser.close').catch(() => {})
  try {
    cdp.ws.close()
  } catch {
    /* ignore */
  }
  setTimeout(() => process.exit(0), 300)
}

main().catch(async (error) => {
  console.error('\n验证失败 ❌', error)
  process.exit(1)
})
