/**
 * 模拟数据（Mock Data）
 * ------------------------------------------------------------
 * 本项目不使用真实后端，所有用户、文章数据均来自本文件。
 * 首次进入应用时，数据会被写入 localStorage；之后所有增删改查
 * 都在浏览器本地完成，刷新页面后数据依然保留。
 */

/** 分类元信息：用于标签配色、文章封面渐变与图标 */
export const CATEGORIES = [
  { key: '前端', color: 'blue', chartColor: '#6366f1', emoji: '🧩', gradient: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)' },
  { key: '后端', color: 'green', chartColor: '#10b981', emoji: '⚙️', gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
  { key: '数据库', color: 'orange', chartColor: '#f59e0b', emoji: '🗄️', gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
  { key: '生活', color: 'magenta', chartColor: '#ec4899', emoji: '🌿', gradient: 'linear-gradient(135deg, #f472b6 0%, #fb7185 100%)' },
  { key: '随笔', color: 'purple', chartColor: '#a855f7', emoji: '✒️', gradient: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)' },
  { key: '旅行', color: 'cyan', chartColor: '#06b6d4', emoji: '🧭', gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' },
]

/** 通过分类名获取元信息，找不到时给出兜底样式 */
export const getCategoryMeta = (category) =>
  CATEGORIES.find((item) => item.key === category) || {
    key: category || '未分类',
    color: 'default',
    emoji: '📄',
    gradient: 'linear-gradient(135deg, #64748b 0%, #475569 100%)',
  }

/** 默认个人资料模板（与需求文档保持一致） */
export const defaultAboutInfoTemplate = {
  name: '未设置昵称',
  avatar: '/avatars/default.svg',
  intro: '这个人很神秘，什么也没留下。',
  details: '欢迎来到我的博客！请登录后完善您的个人信息！',
  email: '未设置邮箱',
  techStack: '暂无',
  interests: '暂无',
  github: '#',
  linkedin: '#',
  personalHomepage: '#',
}

/** 预置用户（演示账号见 README） */
export const mockUsers = [
  {
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    profile: {
      name: '墨小北',
      avatar: '/avatars/admin.svg',
      intro: '前端工程师 / 终身学习者 / 偶尔写点生活',
      details:
        '一个喜欢把复杂问题讲简单的开发者。相信写作是最好的思考方式，于是有了这个「墨记博客」。这里记录技术笔记，也收藏生活里的小确幸。',
      email: 'moxiaobei@example.com',
      techStack: 'React, TypeScript, Ant Design, Node.js, Webpack',
      interests: '写作, 摄影, 手冲咖啡, 城市漫步',
      github: 'https://github.com/',
      linkedin: 'https://www.linkedin.com/',
      personalHomepage: 'https://example.com/',
    },
  },
  {
    username: 'pigstar',
    password: '123456',
    role: 'user',
    profile: {
      name: '阿星',
      avatar: '/avatars/pigstar.svg',
      intro: '爱吃爱逛的武汉伢，用文字记录城市烟火气',
      details:
        '美食是最短的乡愁。希望用脚步丈量城市，用文字留下味道。工作之余喜欢走进老巷子，找一家不起眼的小店坐一下午。',
      email: 'pigstar@example.com',
      techStack: 'JavaScript, Vue, 小程序',
      interests: '美食探店, 旅行, 胶片摄影',
      github: 'https://github.com/',
      linkedin: '#',
      personalHomepage: '#',
    },
  },
  {
    username: 'codecat',
    password: '123456',
    role: 'user',
    profile: {
      name: '代码猫',
      avatar: '/avatars/codecat.svg',
      intro: '后端开发 / 猫奴 / 键盘收藏爱好者',
      details:
        '白天写接口，晚上撸猫。关注系统设计、性能优化与工程效率，喜欢把踩过的坑整理成文。',
      email: 'codecat@example.com',
      techStack: 'Node.js, Go, MySQL, Redis',
      interests: '系统设计, 开源, 猫',
      github: 'https://github.com/',
      linkedin: '#',
      personalHomepage: '#',
    },
  },
  {
    username: 'laozhou',
    password: '123456',
    role: 'user',
    profile: {
      name: '老周',
      avatar: '/avatars/laozhou.svg',
      intro: '十年 DBA，和慢查询死磕到底',
      details:
        '数据不会说谎，慢查询也是。喜欢从执行计划里找线索，也喜欢把排查过程写下来，警醒自己。',
      email: 'laozhou@example.com',
      techStack: 'MySQL, PostgreSQL, Oracle, 运维',
      interests: '数据库, 性能调优, 跑步',
      github: 'https://github.com/',
      linkedin: '#',
      personalHomepage: '#',
    },
  },
]

/** 预置文章 */
export const mockPosts = [
  {
    id: '1766735622630',
    title: '武汉美食打卡全攻略：在烟火气里吃透江湖味',
    author: 'pigstar',
    authorName: '阿星',
    authorAvatar: '/avatars/pigstar.svg',
    date: '2025-12-26 15:53:42',
    category: '生活',
    tags: ['武汉', '美食', '攻略'],
    summary:
      '武汉的美食，从来都藏在市井烟火里。热干面的芝麻酱香飘满老巷，糊汤粉的鲜气裹着油条钻进鼻腔，小龙虾的麻辣在夏夜的排档里沸腾——这份超全攻略，带你从清晨吃到深夜。',
    content: `<h2>过早：从一碗热干面开始</h2>
<p>清晨六点半，武汉的巷子已经醒来。芝麻酱在碗底化开，萝卜丁、酸豆角、葱花依次落进纸碗，筷子上下翻飞，一碗热干面就端到了手里。</p>
<blockquote>在武汉，早餐不叫早餐，叫“过早”。一个“过”字，把匆匆忙忙的早晨过得郑重其事。</blockquote>
<p>热干面讲究“拌得开、挂得住、嚼得香”。第一次吃的人往往败在“拌”上，记住一定要趁热，把酱从碗底挑起来，让每一根面条都穿上芝麻酱的外衣。</p>
<h2>不可错过的打卡清单</h2>
<ul>
<li><strong>蔡林记</strong>：热干面的老字号，芝麻酱醇厚，配一碗蛋酒刚刚好。</li>
<li><strong>户部巷</strong>：小吃密度极高，适合第一次来武汉的朋友一站式打卡。</li>
<li><strong>粮道街</strong>：本地学生党的心头好，油饼包烧麦值得一试。</li>
<li><strong>万松园</strong>：夏夜的小龙虾一条街，麻辣、蒜蓉、十三香各来一盆。</li>
</ul>
<h2>藏在街巷里的味道</h2>
<p>豆皮要选现煎的，蛋香和糯米香混在一起，外皮焦脆、内里软糯；面窝中间薄四周厚，咬下去是脆的；糊汤粉一定要配油条，把油条泡进鲜稠的鱼汤里，是很多武汉人的标配。</p>
<h2>小贴士</h2>
<ul>
<li>过早尽量在早上 7:00—9:00 之间，很多老店卖完就收摊。</li>
<li>小龙虾按斤称，点单前先问清楚价格和口味。</li>
<li>夏天注意防暑，随身带水；冬天江边风大，记得加件外套。</li>
</ul>
<p>最后想说，武汉的味道不只在食物里，也在那些热气腾腾的早点摊、此起彼伏的吆喝声，以及陌生人拼桌时的一句“搭个白”。</p>`,
    views: 328,
  },
  {
    id: '1764312000000',
    title: 'React 19 新特性实战：从 Actions 到 useOptimistic',
    author: 'admin',
    authorName: '墨小北',
    authorAvatar: '/avatars/admin.svg',
    date: '2026-11-28 09:20:11',
    category: '前端',
    tags: ['React', 'Hooks', '前端'],
    summary:
      'React 19 带来了 Actions、useActionState、useOptimistic、use 等一批新能力。本文结合真实表单场景，聊聊这些新 Hooks 该怎么用、什么时候用。',
    content: `<h2>Actions：让表单提交更自然</h2>
<p>在 React 19 中，表单的 <code>action</code> 属性可以直接接收一个函数，提交时 React 会自动管理 pending 状态，并在完成后重置非受控表单。</p>
<pre><code>&lt;form action={async (formData) =&gt; {
  await savePost(formData)
}}&gt;
  &lt;input name="title" /&gt;
  &lt;button type="submit"&gt;发布&lt;/button&gt;
&lt;/form&gt;</code></pre>
<h2>useActionState：状态与提交一体化</h2>
<p>如果需要在提交过程中展示错误信息或返回结果，可以使用 <code>useActionState</code>。它接收一个 action 函数和初始状态，返回当前状态、包装后的 action 以及是否处于 pending。</p>
<pre><code>const [state, formAction, isPending] = useActionState(submitPost, { error: null })</code></pre>
<h2>useOptimistic：先让界面动起来</h2>
<p>乐观更新是提升交互体感的好办法。以点赞为例，点击后立刻把数字加一，如果请求失败再回滚：</p>
<pre><code>const [optimisticLikes, addOptimisticLike] = useOptimistic(likes, (s) =&gt; s + 1)</code></pre>
<h2>use：在渲染中读取 Promise</h2>
<p><code>use</code> 可以读取 Promise 或 Context。配合 Suspense，可以更优雅地处理异步数据。不过它目前仍有一些限制，生产环境需要谨慎评估。</p>
<blockquote>新特性不是为了替代旧写法，而是给了我们更多表达意图的工具。把合适的工具用在合适的地方，才是最重要的。</blockquote>
<h2>实践建议</h2>
<ul>
<li>表单场景优先尝试 Actions 与 useActionState，减少手写 loading 状态。</li>
<li>乐观更新要设计好回滚逻辑，避免界面与真实数据长期不一致。</li>
<li>团队升级前先梳理第三方库的兼容性，尤其是富文本、图表等依赖较深的库。</li>
</ul>`,
    views: 512,
  },
  {
    id: '1763000000000',
    title: 'Ant Design 6 主题定制指南：设计 Token 与暗色模式',
    author: 'admin',
    authorName: '墨小北',
    authorAvatar: '/avatars/admin.svg',
    date: '2026-11-15 20:05:33',
    category: '前端',
    tags: ['Ant Design', '主题', 'CSS'],
    summary:
      'Ant Design 6 延续了 Token 化的设计体系。本文介绍如何通过 ConfigProvider 定制主色、圆角与间距，并结合 CSS 变量实现一套顺滑的明暗主题切换方案。',
    content: `<h2>为什么需要 Token</h2>
<p>过去我们习惯覆盖组件的类名，但这种方式脆弱且难以维护。Design Token 把颜色、圆角、字号等设计决策抽成变量，组件内部统一消费这些变量，定制主题就变成了“改配置”而不是“改样式”。</p>
<h2>在 ConfigProvider 中定制主题</h2>
<pre><code>&lt;ConfigProvider
  theme={{
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: '#2f6fed',
      borderRadius: 10,
    },
  }}
&gt;
  {children}
&lt;/ConfigProvider&gt;</code></pre>
<h2>暗色模式的关键：两套变量</h2>
<p>Ant Design 的 <code>darkAlgorithm</code> 会派生出一整套暗色 Token，但自定义区域（比如文章封面、页脚、渐变背景）不受它控制。我的做法是在 <code>html</code> 上挂一个 <code>data-theme</code> 属性，用 CSS 变量维护两套颜色：</p>
<pre><code>:root { --bg: #f6f7fb; --text: #1f2328; }
[data-theme='dark'] { --bg: #0f1218; --text: #e5e7eb; }</code></pre>
<h2>主题持久化与系统偏好</h2>
<ul>
<li>用户切换主题后写入 localStorage，刷新后保持。</li>
<li>首次访问可参考 <code>prefers-color-scheme</code>，跟随系统偏好。</li>
<li>切换时给根元素加一个过渡类，让背景与文字颜色平滑变化。</li>
</ul>
<h2>常见坑</h2>
<ul>
<li>不要只改 Ant Design 的 Token 而忘记自定义区域的背景色。</li>
<li>暗色模式下阴影需要减弱，否则会出现“脏边”。</li>
<li>图表颜色要跟随主题重新计算，否则坐标轴文字在暗色背景上看不清。</li>
</ul>`,
    views: 287,
  },
  {
    id: '1761800000000',
    title: '使用 Context API 优雅管理登录状态',
    author: 'admin',
    authorName: '墨小北',
    authorAvatar: '/avatars/admin.svg',
    date: '2026-10-30 14:42:08',
    category: '前端',
    tags: ['React', 'Context', '状态管理'],
    summary:
      '中小型项目不一定需要引入 Redux。用 Context API 配合 useState、useCallback 与 localStorage，就能实现一套清晰的登录状态管理方案。',
    content: `<h2>什么时候该用 Context</h2>
<p>当一份状态需要被多个层级的组件共享，而且中间组件并不关心它时，Context 是合适的选择。登录用户信息就是典型例子：导航栏需要它，文章页需要它，个人中心更需要它。</p>
<h2>设计 AuthContext</h2>
<p>核心思路很简单：用 <code>useState</code> 保存当前用户，用 <code>localStorage</code> 做持久化，把登录、注册、退出、更新资料等操作统一封装在 Provider 里。</p>
<pre><code>const [user, setUser] = useState(restoreUser)

const login = useCallback((username, password) =&gt; {
  const found = users.find(...)
  if (!found) return { ok: false, message: '用户名或密码错误' }
  setUser(found)
  persistUser(found)
  return { ok: true }
}, [users])</code></pre>
<h2>持久化：记住我与会话级登录</h2>
<p>登录时提供“记住我”选项：勾选后把用户标识写入 <code>localStorage</code>，否则写入 <code>sessionStorage</code>。这样关闭浏览器后，未勾选的用户需要重新登录，更贴近真实产品的行为。</p>
<blockquote>提醒：Mock 项目把密码也放在了 localStorage 里，仅用于教学演示。真实项目中的密码绝不能在前端存储。</blockquote>
<h2>别忘了 useMemo</h2>
<p>Provider 的 value 如果每次渲染都是新对象，所有消费者都会跟着重渲染。用 <code>useMemo</code> 包一下 value，把稳定的状态和回调暴露出去，是一个成本很低但很有效的优化。</p>`,
    views: 436,
  },
  {
    id: '1760500000000',
    title: 'React Router 7 路由守卫实战笔记',
    author: 'admin',
    authorName: '墨小北',
    authorAvatar: '/avatars/admin.svg',
    date: '2026-10-18 11:15:26',
    category: '前端',
    tags: ['React Router', '权限', '路由'],
    summary:
      '未登录用户点击“写文章”时，应该被重定向到登录页，登录成功后再回到原来的页面。本文用 React Router 7 的 Navigate 与 location.state 实现这一套流程。',
    content: `<h2>PrivateRoute 的基本形态</h2>
<p>创建一个包装组件，读取登录状态。如果未登录，就使用 <code>Navigate</code> 跳转到登录页，同时把当前 location 保存在 state 中：</p>
<pre><code>function PrivateRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) {
    return &lt;Navigate to="/auth" replace state={{ from: location }} /&gt;
  }
  return children
}</code></pre>
<h2>登录后回到原页面</h2>
<p>在登录页读取 <code>location.state?.from</code>，构造目标地址，登录成功后跳转：</p>
<pre><code>const from = location.state?.from
const target = from ? from.pathname + from.search : '/'</code></pre>
<h2>为什么用 replace</h2>
<p>重定向时使用 <code>replace</code>，可以避免用户点击浏览器后退又回到受保护页面，从而产生“后退—跳转—再后退”的死循环。</p>
<h2>权限控制的两个层次</h2>
<ul>
<li><strong>路由级</strong>：未登录不能进入写文章、归档、个人中心。</li>
<li><strong>操作级</strong>：文章作者与管理员才能编辑、删除文章。</li>
</ul>
<p>两层都做好，才算完整的权限控制。管理员权限可以在 Mock 用户数据里用 <code>role</code> 字段标记。</p>`,
    views: 365,
  },
  {
    id: '1759200000000',
    title: 'Mock 数据方案对比：JSON 文件 vs localStorage',
    author: 'pigstar',
    authorName: '阿星',
    authorAvatar: '/avatars/pigstar.svg',
    date: '2026-09-22 16:30:45',
    category: '前端',
    tags: ['Mock', 'localStorage', '工程化'],
    summary:
      '前端课程设计里常用的 Mock 方案有两种：静态 JSON 文件和 localStorage。它们各自适合什么场景？如何让页面刷新后数据不丢失？',
    content: `<h2>两种常见方案</h2>
<p>静态 JSON 文件的好处是简单、可读、可版本管理；缺点是一次写入后无法在浏览器里直接修改。localStorage 则可以在客户端完成增删改查，刷新后数据依然保留，更接近真实系统的使用体验。</p>
<h2>为什么选择 localStorage 作为数据层</h2>
<ul>
<li>无需后端即可完成发布、编辑、删除等完整流程。</li>
<li>刷新页面后数据不丢失，演示效果更接近真实产品。</li>
<li>可以在浏览器开发者工具中直接查看与重置数据，便于调试。</li>
</ul>
<h2>首次加载时初始化</h2>
<p>思路是：读取 storage，如果不存在，就把预置 Mock 数据写入。注意要深拷贝，避免直接修改原对象。</p>
<pre><code>const raw = localStorage.getItem(KEY)
if (raw) return JSON.parse(raw)
const initial = structuredClone(mockPosts)
localStorage.setItem(KEY, JSON.stringify(initial))
return initial</code></pre>
<h2>需要注意的点</h2>
<ul>
<li>存储大小有限（通常 5MB 左右），不适合存图片等大体积内容。</li>
<li>JSON.stringify 无法保存 Date、函数等类型，日期建议统一存字符串。</li>
<li>Storage 只对同域名生效，部署到不同域名后数据不共享。</li>
<li>清理浏览器数据或更换设备后，本地数据会丢失，需要提供“重置数据”入口。</li>
</ul>`,
    views: 198,
  },
  {
    id: '1757900000000',
    title: 'Create React App 5 构建优化清单：让首屏更快一点',
    author: 'admin',
    authorName: '墨小北',
    authorAvatar: '/avatars/admin.svg',
    date: '2026-08-09 10:10:10',
    category: '前端',
    tags: ['Create React App', 'Webpack', '构建'],
    summary:
      '从路由懒加载、依赖分包到图片优化，一份基于 Create React App 与 Webpack 的构建优化清单。',
    content: `<h2>1. 路由懒加载</h2>
<p>首屏之外的页面按需加载，可以显著减小入口包体积。React 中用 <code>lazy</code> 配合 <code>Suspense</code> 即可：</p>
<pre><code>const Archive = lazy(() =&gt; import('./pages/Archive'))</code></pre>
<h2>2. 合理分包</h2>
<p>把变化频率低的依赖（如 React、Ant Design）拆成独立 chunk，利用浏览器缓存。Create React App 默认使用 Webpack 5，可以通过 craco、react-app-rewired 或 eject 后修改 <code>splitChunks</code> 策略。</p>
<h2>3. 按需引入组件</h2>
<p>Ant Design 6 默认支持 ESM Tree Shaking，但前提是使用具名导入。避免全量引入，减少最终产物体积。</p>
<h2>4. 构建产物分析</h2>
<ul>
<li>执行 <code>npm run build</code> 查看 build/ 目录下的分包结果，或配合 source-map-explorer 定位大模块。</li>
<li>关注首屏 JS 的 gzip 体积，而不是只看原始大小。</li>
<li>对比优化前后的指标，用数据说话。</li>
</ul>
<blockquote>优化的第一步永远是测量，而不是凭感觉删代码。</blockquote>`,
    views: 245,
  },
  {
    id: '1756000000000',
    title: 'SQL 索引优化：一次慢查询排查记录',
    author: 'laozhou',
    authorName: '老周',
    authorAvatar: '/avatars/laozhou.svg',
    date: '2026-07-21 09:05:18',
    category: '数据库',
    tags: ['MySQL', '索引', '性能优化'],
    summary:
      '一条跑了 8 秒的列表查询，背后可能是索引失效、回表过多或统计信息过期。本文记录一次真实的排查过程。',
    content: `<h2>问题现象</h2>
<p>文章列表接口在数据量增长到百万级后明显变慢，平均响应时间从 80ms 涨到了 8s，且越翻到后面的页码越慢。</p>
<h2>第一步：看执行计划</h2>
<p>使用 <code>EXPLAIN</code> 查看执行计划，重点关注 <code>type</code>、<code>key</code>、<code>rows</code> 与 <code>Extra</code> 列。本次发现查询走了全表扫描，索引竟然没有命中。</p>
<h2>根因分析</h2>
<ul>
<li>查询条件里的字段做了函数运算，导致索引失效。</li>
<li>排序字段与索引顺序不一致，触发了 filesort。</li>
<li>深分页 <code>LIMIT 100000, 10</code> 需要扫描大量行后才能丢弃。</li>
</ul>
<h2>优化方案</h2>
<ul>
<li>改写查询条件，把函数运算移到参数侧。</li>
<li>建立联合索引 <code>(category, create_time)</code>，让筛选与排序走同一个索引。</li>
<li>深分页改为基于上一页最后一条记录的主键游标查询。</li>
</ul>
<h2>复盘</h2>
<p>索引不是越多越好。每个索引都会增加写入成本，要结合真实查询模式来设计。上线前用生产数据量做一次执行计划检查，往往能省下很多事故。</p>`,
    views: 421,
  },
  {
    id: '1754300000000',
    title: 'Node.js 中间件设计模式浅谈',
    author: 'codecat',
    authorName: '代码猫',
    authorAvatar: '/avatars/codecat.svg',
    date: '2026-06-14 19:48:02',
    category: '后端',
    tags: ['Node.js', '中间件', '架构'],
    summary:
      '日志、鉴权、跨域、错误处理……这些横切关注点如何优雅地组织？聊聊 Node.js 中间件的洋葱模型与组合方式。',
    content: `<h2>什么是中间件</h2>
<p>中间件本质上是一串按顺序执行的函数，每个函数都可以访问请求与响应对象，并通过 <code>next</code> 决定是否继续向下执行。</p>
<h2>洋葱模型</h2>
<p>Express 风格的中间件是线性流水线；Koa 的 <code>async/await</code> 则形成了洋葱模型：请求穿过每一层，响应再原路返回。这让计时、日志、错误兜底等逻辑的实现非常自然。</p>
<pre><code>async function timer(ctx, next) {
  const start = Date.now()
  await next()
  ctx.set('X-Response-Time', Date.now() - start + 'ms')
}</code></pre>
<h2>顺序很重要</h2>
<ul>
<li>日志、追踪类中间件放在最前面。</li>
<li>鉴权放在业务路由之前，但不要挡住健康检查。</li>
<li>错误处理中间件放在最后，专门兜底异常。</li>
</ul>
<blockquote>中间件的价值在于关注点分离：让业务代码只关心业务。</blockquote>`,
    views: 176,
  },
  {
    id: '1751800000000',
    title: '秋天的第一场 Citywalk：上海梧桐区漫步',
    author: 'pigstar',
    authorName: '阿星',
    authorAvatar: '/avatars/pigstar.svg',
    date: '2026-05-02 17:22:40',
    category: '旅行',
    tags: ['上海', 'Citywalk', '旅行'],
    summary:
      '不赶景点，不打卡网红店，沿着武康路一路走到安福路，把一个下午交给梧桐树影和街角咖啡店。',
    content: `<h2>路线概览</h2>
<p>武康大楼 → 武康路 → 五原路 → 安福路 → 乌鲁木齐中路，全程约 3 公里，走走停停一个下午刚刚好。</p>
<h2>武康大楼</h2>
<p>清晨人少的时候最适合拍照。红砖外墙在阳光下很有年代感，街角的风吹过来，能闻到面包店新出炉的香气。</p>
<h2>五原路与安福路</h2>
<p>这一带藏着很多独立书店和小咖啡馆。不赶时间的话，随便拐进一条弄堂，都会有惊喜。点一杯手冲，坐在窗边看行人来来往往，是城市漫步最舒服的时刻。</p>
<h2>随身清单</h2>
<ul>
<li>一双舒服的鞋，比什么都重要。</li>
<li>相机或手机，记录路边的猫和树影。</li>
<li>充电宝、防晒、水。</li>
<li>一份好心情，以及不赶时间的决心。</li>
</ul>
<p>Citywalk 的意义不在于走了多远，而在于重新用慢下来的眼光看一座城市。</p>`,
    views: 302,
  },
  {
    id: '1749600000000',
    title: '从零实现一个前端分页组件',
    author: 'admin',
    authorName: '墨小北',
    authorAvatar: '/avatars/admin.svg',
    date: '2026-04-11 13:30:00',
    category: '前端',
    tags: ['组件设计', '分页', 'React'],
    summary:
      '分页看似简单，边界条件却不少。本文从数据切片、页码计算到省略号展示，一步步实现一个可复用的分页逻辑。',
    content: `<h2>分页的本质</h2>
<p>前端分页的核心只有两步：根据当前页码与每页条数计算切片区间，然后截取数组。</p>
<pre><code>const start = (page - 1) * pageSize
const current = list.slice(start, start + pageSize)</code></pre>
<h2>页码窗口与省略号</h2>
<p>当总页数很多时，不能把所有页码都渲染出来。常见做法是：始终展示首页、尾页、当前页附近的若干页码，中间用省略号代替。</p>
<h2>边界条件</h2>
<ul>
<li>删除最后一页的最后一条数据后，当前页需要自动回退。</li>
<li>筛选条件变化时，页码要重置为第一页。</li>
<li>总数为 0 时要展示空状态，而不是一个没有内容的分页器。</li>
</ul>
<h2>在项目中使用</h2>
<p>本项目直接使用 Ant Design 的 <code>Pagination</code> 组件，并配合 <code>useSearchParams</code> 把页码同步到地址栏，刷新或分享链接后仍能回到同一页。</p>`,
    views: 233,
  },
  {
    id: '1767200000000',
    title: '我的 2025 年度总结：慢一点，也没关系',
    author: 'pigstar',
    authorName: '阿星',
    authorAvatar: '/avatars/pigstar.svg',
    date: '2025-12-31 23:59:00',
    category: '随笔',
    tags: ['年度总结', '随笔'],
    summary:
      '这一年没有惊天动地的大事，但学会了几道菜，看了一些书，也把博客坚持写了下来。慢一点，也没关系。',
    content: `<h2>关于工作</h2>
<p>最大的变化是学会了给任务排优先级。以前总觉得事情做不完，后来发现，真正重要的事情其实没有那么多。把精力留给重要的事，剩下的尽力就好。</p>
<h2>关于生活</h2>
<p>学会了做三道拿手菜：红烧肉、番茄牛腩和一碗很稳的葱油拌面。周末开始去公园走路，手机放在包里，听风、看树、看云。</p>
<h2>关于写作</h2>
<p>今年在这个博客里写了十几篇文章，有技术笔记，也有生活碎片。写作让我把模糊的感受变成清晰的句子，也让我认识了一些有趣的读者。</p>
<h2>给明年的自己</h2>
<ul>
<li>继续阅读，保持好奇。</li>
<li>少熬夜，多运动。</li>
<li>把“慢一点也没关系”真正落到生活里。</li>
</ul>
<blockquote>慢慢来，比较快。</blockquote>`,
    views: 389,
  },
]
