# 墨记博客 · React + Ant Design 博客系统（MockAPI.io 云端版）

> React 课程设计作品 · 学号：202531116020260 · 姓名：袁铭杰  
> 在线演示地址：`https://react-blog-demo.pages.dev/`  
> 源码仓库地址：`https://github.com/YYYyyy-coder/my-blog-app`

## 一、项目简介

「墨记博客」是一个**前端博客系统**，使用 React 19 函数组件与 Hooks 开发，UI 基于 Ant Design 6，路由使用 React Router 7，使用 **Create React App 5（react-scripts，底层 Webpack 5）** 创建与构建项目。

项目不连接真实业务后端，而是使用 **MockAPI.io** 提供的云端 REST Mock API 模拟后端接口：

- 用户资源：`user`（当前项目实际资源名，单数）
- 文章资源：`posts`

用户注册登录、文章增删改查、阅读量、作者资料同步都通过 `fetch` 调用 MockAPI.io 完成；`localStorage` / `sessionStorage` 只保存登录会话、主题与已读记录等浏览器端状态。

系统覆盖了课程设计的全部核心流程：

- 用户注册、登录、退出登录与登录状态恢复
- 文章列表、全文搜索、分类/标签筛选、排序与分页
- 文章详情、富文本发布、编辑与删除
- 按年/月归档，文章统计与分类占比图表
- 个人中心资料展示与编辑、“我的文章”管理
- 基于登录状态的路由守卫，以及作者/管理员操作权限控制

## 二、功能清单（对应课程设计阶段）

### 阶段一：基础组件与页面结构（15 分）

- [x] 使用 **Create React App（react-scripts 5）** 初始化 React 19 项目
- [x] 安装并配置 Ant Design 6、React Router 7、Recharts
- [x] 拆分公共组件：`Header`、`Footer`、`PostCard`、`ArchiveItem`、`RichTextEditor`、`PrivateRoute`
- [x] 创建页面组件：Home、Auth、PostDetail、WritePost、Archive、About、NotFound
- [x] 配置嵌套路由与全局布局，导航高亮、移动端抽屉菜单均可用

### 阶段二：状态管理与表单处理（20 分）

- [x] 在 `src/api/mockData.js` 中定义预置用户、文章与个人资料模板，并导入 MockAPI.io
- [x] 使用 Ant Design `Form` 实现登录/注册表单
- [x] 表单校验：用户名 3-20 位、密码 6-20 位、确认密码一致、昵称长度限制等
- [x] 使用 **Context API**（`AuthContext`）管理用户状态
- [x] 使用 `localStorage` / `sessionStorage` 持久化登录状态（“记住我”）
- [x] 登录校验失败、注册重名等场景均有明确提示

### 阶段三：文章列表与详情（20 分）

- [x] MockAPI.io 的 `posts` 资源包含标题、摘要、正文、作者、时间、分类、标签、阅读量等字段
- [x] 使用 Ant Design `Card` 展示文章卡片，含分类封面、摘要、作者、标签
- [x] 使用 `Pagination` 实现分页（每页 6 篇）
- [x] 首页支持关键词**全文搜索**（标题、摘要、正文、作者、标签）并高亮命中词
- [x] 支持分类筛选、热门标签筛选、最新/最早/阅读最多排序
- [x] 文章详情页渲染富文本内容，展示作者、时间、阅读量、相关文章
- [x] 列表点击进入详情，路由跳转正常

### 阶段四：用户信息与文章归档（15 分）

- [x] “我的”页面展示当前登录用户资料与统计
- [x] 支持编辑昵称、头像、简介、邮箱、技术栈、兴趣爱好、社交链接
- [x] 归档页按“年 / 月”使用 `Collapse` + `Timeline` 展示文章
- [x] 归档统计：文章总数、分类数、标签数、总阅读量、总字数
- [x] 使用 **Recharts** 展示每月文章发布量柱状图与分类占比环形图
- [x] “我的”页面与归档页面均需登录后访问

### 阶段五：文章发布与编辑（15 分）

- [x] 集成**富文本编辑器**（基于 `contentEditable` 自研，支持标题、加粗、斜体、下划线、列表、引用、链接、图片、清除格式、撤销/重做、实时预览）
- [x] 发布文章，自动生成摘要（可手动填写）
- [x] 编辑已有文章，回填全部字段
- [x] 删除文章（列表、详情、个人中心均可删除，带二次确认）
- [x] 分类选择、多标签选择/新建
- [x] 仅登录用户可发布文章；仅作者本人或管理员可编辑/删除

### 阶段六：路由守卫与权限控制（10 分）

- [x] 实现 `PrivateRoute` 组件，未登录时重定向到登录页
- [x] 登录成功后通过 `location.state.from` 返回原访问页面
- [x] 保护页面：写文章 `/write`、编辑 `/edit/:id`、归档 `/archive`、个人中心 `/about`
- [x] 管理员（`role: 'admin'`）可管理所有文章，普通用户仅能管理自己的文章
- [x] 编辑页对“文章不存在”“无权编辑”分别展示 404 / 403 结果页

### 阶段七：项目文档（5 分）

- [x] 本 README
- [x] 课程设计报告：`report/202531116020260袁铭杰软件开发基础课程设计（react）.docx`
- [x] 报告 PDF 预览版：`report/202531116020260袁铭杰软件开发基础课程设计（react）.pdf`
- [x] 运行截图：`report/assets/`
- [x] 任务书、答辩记录表（已按学院官方模板填入；答辩问题与签名需现场手写）

### 加分项

| 加分项 | 分值 | 完成情况 |
| --- | --- | --- |
| 响应式设计 | 5 分 | ✅ 适配桌面端、平板与手机；移动端提供抽屉导航 |
| 暗色主题 | 5 分 | ✅ 明/暗主题切换，Ant Design Token 与自定义 CSS 变量联动，持久化到 localStorage |
| 图表统计 | 5 分 | ✅ Recharts 柱状图 + 环形图 |
| 搜索优化 | 5 分 | ✅ 全文搜索、分类/标签筛选、排序、URL 参数同步、关键词高亮 |
| 动画效果 | 5 分 | ✅ 页面淡入、卡片悬浮、Hero 浮动元素、主题过渡等 |
| PWA 支持 | 5 分 | ⬜ 未实现（可选，按需扩展） |

> 加分项按“最多 10 分”计，本项目已完成其中 5 项（响应式、暗色主题、图表、搜索优化、动画）。

## 三、技术栈

| 类别 | 选型 | 说明 |
| --- | --- | --- |
| 前端框架 | React 19.3 | 函数组件 + Hooks |
| 开发语言 | JavaScript（ES6+ / JSX） | 未使用 TypeScript |
| UI 组件库 | Ant Design 6.7 | `ConfigProvider` 主题定制、Form、Card、Pagination 等 |
| 图标 | @ant-design/icons 6 | Ant Design 图标 |
| 路由 | React Router 7.18 | `BrowserRouter`、`Routes`、`Navigate`、`useSearchParams` |
| 状态管理 | React Context API + useState | `AuthContext`、`BlogContext`、`ThemeContext` |
| 图表 | Recharts 3.11 | 柱状图、环形图 |
| 日期处理 | dayjs | 与 Ant Design 共享依赖 |
| 创建 / 构建工具 | **Create React App 5.0.1（react-scripts，Webpack 5）** | 开发服务器、生产构建、路由懒加载 |
| 云端 Mock API | **MockAPI.io**（`user` / `posts` 资源） | 通过 REST API 完成用户与文章数据的读写 |
| 本地存储 | localStorage / sessionStorage | 登录会话、主题、已读记录 |
| 本地预览 | serve | `npm run preview` 启动 4173 端口静态服务 |

> 需求文档阶段一要求“使用 creat-react-app 初始化 React 项目”，1.2 节技术栈也写明 Webpack。本项目据此采用 **Create React App（Webpack 5）**，不引入 Vite；评分表中“Vite + React 项目”的表述与阶段一、技术栈不一致，这里以任务书正文为准。

## 四、MockAPI.io 云端配置

项目根目录的 `.env` 已填写当前 MockAPI.io 项目配置（公开地址，不包含密钥）：

```bash
REACT_APP_MOCKAPI_BASE_URL=https://6b3082f43e2ec0070e9d7ab7.mockapi.io/api/v1
REACT_APP_MOCKAPI_USERS_RESOURCE=user
REACT_APP_MOCKAPI_POSTS_RESOURCE=posts
```

当前云端资源说明：

| 资源 | 实际名称 | 说明 |
| --- | --- | --- |
| 用户 | `user` | 字段包含 `username`、`password`、`role`、`name`、`avatar`、`intro`、`details`、`email`、`techStack`、`aboutInfo`、`profile` 等 |
| 文章 | `posts` | 字段包含 `title`、`summary`、`content`、`author`、`authorName`、`authorAvatar`、`date`、`updatedAt`、`category`、`tags`、`views` |

注意：

- 用户资源名是 **`user`（单数）**，不是 `users`。
- 当前 MockAPI.io 项目的 `user` 资源对 `DELETE /user/:id` 返回 404，因此无法通过接口删除用户；`posts` 资源可以正常删除。
- 正因如此，“重置演示数据”会清空并重新写入文章、恢复默认账号资料，但**额外注册的账号会保留**。
- 重新导入预置数据可执行 `node scripts/seed-mockapi.mjs`；该脚本会清理并重建文章，对默认账号执行 PUT 更新，不会删除额外账号。

## 五、演示账号

| 角色 | 用户名 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | `admin` | `admin123` | 可编辑/删除所有文章，显示“管理员”标识 |
| 普通用户 | `pigstar` | `123456` | 可管理自己的文章 |
| 普通用户 | `codecat` | `123456` | 可管理自己的文章 |
| 普通用户 | `laozhou` | `123456` | 可管理自己的文章 |

登录页也提供了演示账号提示。也可以点击“注册”创建新账号，新用户会自动登录。注册测试可能留下一个 `tester_时间戳` 账号，它不影响演示，可在 MockAPI.io 控制台手动删除。

## 六、在 VS Code 中运行

### 1. 打开项目

用 VS Code 打开本目录（`my-blog-app` 文件夹）。项目已提供 `.vscode/extensions.json` 与 `.vscode/settings.json`，打开后可按提示安装推荐的 React 代码片段与 Prettier 扩展。

### 2. 安装依赖

在 VS Code 中按 `` Ctrl + ` `` 打开终端，执行：

```bash
npm install
```

### 3. 导入 / 恢复云端演示数据（可选）

首次运行或演示数据被修改后，可执行：

```bash
node scripts/seed-mockapi.mjs
```

该脚本会连接 `.env` 中的 MockAPI.io 项目，写入 4 个默认账号和 12 篇文章。要求本机可以访问外部网络。

### 4. 启动开发服务器

```bash
npm start
# 或 npm run dev（等价别名）
```

浏览器访问终端输出的地址（Create React App 默认 `http://localhost:3000/`）。

### 5. 生产构建与本地预览

```bash
npm run build
npm run preview
```

预览地址默认 `http://localhost:4173/`，构建产物位于 `build/`。`npm run preview` 使用 `serve -s build` 启动静态服务，已包含 SPA 回退。

### 6. 可用脚本

| 命令 | 作用 |
| --- | --- |
| `npm start` | 启动 CRA 开发服务器（Webpack Dev Server，默认 3000 端口） |
| `npm run dev` | `npm start` 的别名 |
| `npm run build` | 生成生产构建，输出到 `build/` |
| `npm run preview` | 使用 serve 在 4173 端口预览 `build/` |
| `npm test` | CRA 内置测试运行器（本项目未编写单元测试） |
| `node scripts/seed-mockapi.mjs` | 向 MockAPI.io 导入预置用户与文章 |
| `node scripts/capture.mjs` | 端到端验证并生成报告截图（需先启动 preview 与 Edge 远程调试，见下文） |

## 七、项目结构

```text
my-blog-app/
├── build/                      # CRA 生产构建产物（npm run build 生成）
├── public/
│   ├── index.html              # CRA HTML 模板（含 %PUBLIC_URL%）
│   ├── _redirects              # Netlify / Cloudflare Pages SPA 回退规则
│   ├── favicon.svg
│   └── avatars/                # 本地头像（SVG）
├── report/
│   ├── assets/                 # 课程设计报告运行截图
│   ├── 202531116020260袁铭杰软件开发基础课程设计（react）.docx
│   ├── 202531116020260袁铭杰软件开发基础课程设计（react）.pdf
│   ├── 课程设计报告-墨记博客.docx  # 同内容副本
│   └── 课程设计报告-墨记博客.pdf   # 同内容副本
├── scripts/
│   ├── capture.mjs             # 端到端验证 + 截图脚本（Edge CDP）
│   └── seed-mockapi.mjs        # 将 mockData.js 导入 MockAPI.io
├── src/
│   ├── api/
│   │   ├── mockApi.js          # MockAPI.io 异步 REST 接口层
│   │   ├── mockData.js         # 预置用户、文章、分类、默认资料模板
│   │   └── storage.js          # 本地存储键定义（会话、主题、已读记录）
│   ├── components/
│   │   ├── ArchiveItem/index.jsx  # 归档时间线项
│   │   ├── Footer/index.jsx
│   │   ├── Header/index.jsx
│   │   ├── Highlight.jsx          # 搜索关键词高亮
│   │   ├── PostCard/index.jsx     # 文章卡片
│   │   ├── PrivateRoute.jsx       # 私有路由守卫
│   │   └── RichTextEditor/index.jsx
│   ├── context/
│   │   ├── AuthContext.jsx     # 登录状态管理与云端会话恢复
│   │   ├── BlogContext.jsx     # 文章数据加载与管理
│   │   └── ThemeContext.jsx    # 明暗主题管理
│   ├── layouts/
│   │   └── MainLayout.jsx      # 页眉 + 内容 + 页脚
│   ├── pages/
│   │   ├── About/index.jsx     # 个人中心
│   │   ├── Archive/index.jsx   # 文章归档 + 图表
│   │   ├── Auth/index.jsx      # 登录 / 注册
│   │   ├── Home/index.jsx      # 首页
│   │   ├── NotFound/index.jsx  # 404
│   │   ├── PostDetail/index.jsx
│   │   └── WritePost/index.jsx # 写文章 / 编辑文章
│   ├── utils/helpers.js        # 文本处理、日期相关工具
│   ├── App.jsx                 # 主题、上下文、路由与云端加载门控
│   ├── index.css               # 全局样式（含响应式与暗色主题）
│   └── index.js                # CRA 入口文件
├── .env                        # MockAPI.io Base URL 与资源名
├── .vscode/                    # VS Code 推荐配置
├── package.json
├── vercel.json                 # Vercel 构建目录与 SPA 重写规则
└── README.md
```

## 八、页面与路由

| 路径 | 页面 | 是否需要登录 | 说明 |
| --- | --- | --- | --- |
| `/` | 首页 | 否 | 搜索、分类/标签筛选、排序、分页 |
| `/auth` | 登录/注册 | 否（已登录会跳转） | 登录成功返回来时的页面 |
| `/posts/:id` | 文章详情 | 否 | 展示全文；作者/管理员可编辑、删除 |
| `/archive` | 文章归档 | 是 | 统计卡片 + 图表 + 年月归档 |
| `/write` | 写文章 | 是 | 富文本发布 |
| `/edit/:id` | 编辑文章 | 是 | 仅作者本人或管理员 |
| `/about` | 个人中心 | 是 | 资料展示/编辑 + 我的文章 |
| `*` | 404 | 否 | 未知路由兜底 |

## 九、核心实现说明

### 1. MockAPI.io 接口层

`src/api/mockApi.js` 封装全部云端请求，使用 `fetch` + `async/await`，统一处理 JSON 与 HTTP 错误：

| 函数 | 接口 | 说明 |
| --- | --- | --- |
| `getUserByUsername` | `GET /user` | 页面刷新时按用户名恢复登录用户 |
| `login` | `GET /user` | 拉取用户列表并比对用户名与密码 |
| `register` | `GET /user` + `POST /user` | 检查重名后创建用户 |
| `updateProfile` | `GET /user` + `PUT /user/:id` | 更新个人资料 |
| `getPosts` | `GET /posts` | 应用启动时加载文章列表 |
| `createPost` | `POST /posts` | 发布文章 |
| `updatePost` | `GET /posts/:id` + `PUT /posts/:id` | 编辑文章 |
| `deletePost` | `DELETE /posts/:id` | 删除文章 |
| `incrementViews` | `GET /posts/:id` + `PUT /posts/:id` | 阅读量加一 |
| `updateAuthorProfile` | `GET /posts` + 多次 `PUT /posts/:id` | 同步作者昵称与头像 |
| `reset` | 多次 `DELETE/PUT/POST` | 恢复预置文章与默认账号 |

MockAPI.io 是通用 REST 服务，不提供登录、权限校验等业务逻辑，因此这些逻辑在前端组合完成：登录先拉取 `user` 列表再比对密码；文章权限在页面上按作者或管理员判断。

### 2. Context API 状态管理

- `AuthContext`：应用启动时若存在登录标识，会调用 `getUserByUsername` 恢复用户；提供 `login`、`register`、`logout`、`updateProfile`，并暴露 `initializing` 供加载门控使用。
- `BlogContext`：应用启动时调用 `getPosts` 拉取文章，提供 `loading`、`error` 与文章 CRUD 方法；只有接口成功后才更新本地 React 状态。
- `ThemeContext`：管理 `light` / `dark`，设置 `document.documentElement.dataset.theme`，并写入 localStorage。

`AppRoutes` 会在 `initializing || loading` 时显示加载页，避免登录状态或文章尚未返回时误判为未登录、文章不存在；云端请求失败时展示错误提示和“重新加载”按钮。

### 3. 路由守卫

```jsx
export default function PrivateRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }
  return children
}
```

登录页读取 `location.state.from`，拼接 `pathname + search`，登录成功后 `navigate(target, { replace: true })` 回到原页面。路由配置中对 `/write`、`/edit/:id`、`/archive`、`/about` 使用了 `PrivateRoute`。

### 4. 本地存储与会话

| localStorage Key | 内容 |
| --- | --- |
| `my-blog-current-user-local` | 勾选“记住我”时的当前用户名 |
| `my-blog-theme` | 当前主题（`light` / `dark`） |
| `my-blog-viewed-posts`（sessionStorage） | 本次会话已计阅读量的文章 id |

用户与文章正文不再保存在 localStorage；旧版本遗留的 `my-blog-users-v1`、`my-blog-posts-v1` 会在重置时清理。页面退出登录会清除会话标识。

### 5. 富文本编辑器

`RichTextEditor` 使用 `contentEditable` 与 `document.execCommand` 实现，不引入额外的编辑器依赖：

- 标题 H2 / H3、加粗、斜体、下划线
- 有序/无序列表、引用
- 插入链接、图片
- 清除格式、撤销/重做
- 实时预览与字数统计
- 组件通过 `value` / `onChange` 接入 Ant Design `Form`

### 6. 搜索优化

- 搜索范围：标题、摘要、正文纯文本、作者、分类、标签
- 使用 `useSearchParams` 将 `q`、`category`、`tag`、`sort`、`page` 同步到 URL，支持刷新保持与浏览器前进/后退
- 结果标题与摘要中命中关键词高亮
- 组合筛选：关键词 + 分类 + 标签 + 排序

### 7. 归档与图表

- 使用 `Map` 按年、月聚合文章，`Collapse` 展示年份，`Timeline` 展示月份下的文章
- 月度柱状图：从最早文章到最新文章逐月补齐 0 值
- 分类环形图：按分类统计文章数量
- 图表颜色跟随明暗主题变化

### 8. 权限控制

- 路由级：未登录不能进入受保护页面
- 操作级：文章作者或 `role === 'admin'` 才能编辑/删除
- 编辑页对无权用户展示 403 结果页

## 十、Mock 数据结构

`src/api/mockData.js` 是云端种子数据的来源，`scripts/seed-mockapi.mjs` 会把它写入 MockAPI.io。应用运行时读取的是云端资源。

### 用户

```js
{
  username: 'admin',
  password: 'admin123',
  role: 'admin', // 'admin' | 'user'
  profile: {
    name: '墨小北',
    avatar: '/avatars/admin.svg',
    intro: '前端工程师 / 终身学习者 / 偶尔写点生活',
    details: '……',
    email: 'moxiaobei@example.com',
    techStack: 'React, TypeScript, Ant Design, Node.js, Webpack',
    interests: '写作, 摄影, 手冲咖啡, 城市漫步',
    github: 'https://github.com/',
    linkedin: 'https://www.linkedin.com/',
    personalHomepage: 'https://example.com/',
  },
}
```

云端 `user` 资源会同时保存扁平字段（`name`、`avatar`、`intro`、`details`、`email`、`techStack`）、`aboutInfo` 与嵌套的 `profile`。`mockApi.js` 读取时会合并这些字段并去掉密码，再交给 Context。

### 文章

```js
{
  id: '1766735622630',
  title: '武汉美食打卡全攻略：在烟火气里吃透江湖味',
  author: 'pigstar',
  authorName: '阿星',
  authorAvatar: '/avatars/pigstar.svg',
  date: '2025-12-26 15:53:42',
  updatedAt: '2025-12-26 15:53:42',
  category: '生活',
  tags: ['武汉', '美食', '攻略'],
  summary: '……',
  content: '<h2>……</h2><p>……</p>',
  views: 328,
}
```

云端 `posts` 资源使用相同字段；新建文章时由 MockAPI.io 生成 `id`，应用内会将 `id` 统一转为字符串。

### 分类

```js
export const CATEGORIES = [
  { key: '前端', color: 'blue', chartColor: '#6366f1', emoji: '🧩', gradient: '...' },
  // 后端、数据库、生活、随笔、旅行
]
```

预置数据规模为 4 个用户、12 篇文章、6 个分类、33 个唯一标签，正文约 6200 字。当前测试环境额外保留了一个 `tester_时间戳` 注册测试账号。

## 十一、部署指南

### 通用步骤

```bash
npm install
npm run build
# 将 build/ 目录部署到任意静态服务器 / 静态托管平台
```

> 前端部署后仍需要能访问 MockAPI.io；本项目使用 `BrowserRouter`（HTML5 History 路由），部署时需要配置 **SPA 回退**：所有未匹配的路径返回 `index.html`。

### Cloudflare Pages（当前线上地址）

本项目已部署在 Cloudflare Pages：`https://react-blog-demo.pages.dev/`。构建命令 `npm run build`，输出目录 `build`；`public/_redirects` 会被复制到构建产物，用于 SPA 回退。

修改代码后，需要重新运行 `npm run build`，并把代码推送到 Cloudflare Pages 所关联的仓库，线上地址才会更新。

### Nginx 示例

```nginx
server {
  listen 80;
  server_name blog.example.com;

  root /var/www/my-blog-app/build;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /static/ {
    expires 30d;
    add_header Cache-Control "public, immutable";
  }
}
```

### Vercel

项目已包含 `vercel.json`，构建命令 `npm run build`，输出目录 `build`，已配置 SPA 重写。直接导入仓库即可。

### Netlify

项目 `public/_redirects` 已包含回流规则，构建命令 `npm run build`，发布目录 `build`。

### GitHub Pages

需要在 `package.json` 中增加 `"homepage": "https://<用户名>.github.io/<仓库名>"`，然后重新构建，并把 `build/` 发布到 GitHub Pages。由于使用 `BrowserRouter`，还需要为 `BrowserRouter` 设置 `basename={process.env.PUBLIC_URL}`，或改用 `HashRouter` 并处理 404 重定向。

### 已部署信息

- 在线演示地址：`https://react-blog-demo.pages.dev/`
- 源码仓库地址：`https://github.com/YYYyyy-coder/my-blog-app`

## 十二、自动化验证与截图

`scripts/capture.mjs` 通过 Edge 无头浏览器 + Chrome DevTools Protocol 对 CRA 生产构建做端到端验证，同时用 Node `fetch` 直接校验 MockAPI.io 云端数据，覆盖：

- 首页展示、分页、暗色主题切换
- 未登录访问受保护页面重定向
- 登录后返回原页面
- 富文本发布文章、详情渲染、MockAPI.io 云端新增文章
- 全文搜索与高亮
- 归档与图表渲染
- 个人资料修改写入 MockAPI.io
- 编辑、删除文章并校验云端数据
- 404 页面
- 移动端布局与抽屉菜单
- 退出登录与新用户注册写入 MockAPI.io

本次验证结果：全部通过，未捕获页面异常或控制台错误。测试后可用 `node scripts/seed-mockapi.mjs` 恢复预置文章与默认账号；由于 `user` 资源不支持 DELETE，注册测试账号会保留。

运行方式：

```bash
# 第一步：确保云端有预置数据
node scripts/seed-mockapi.mjs

# 终端 1
npm run build
npm run preview

# 终端 2：以远程调试端口启动 Edge（Windows 示例）
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" `
  --headless=new --disable-gpu --hide-scrollbars `
  --remote-debugging-port=9222 --remote-allow-origins=* `
  --user-data-dir="./screenshots/edge-profile" `
  --window-size=1440,1100 about:blank

# 终端 3
node scripts/capture.mjs
```

脚本会把截图输出到 `report/assets/`。请先确认端口 `9222` 与 `4173` 未被占用。

## 十三、已知限制

- 用户与文章数据存放在 MockAPI.io 云端，必须联网；MockAPI.io 免费项目可能有请求频率限制。
- 当前 MockAPI.io 项目的 `user` 资源不支持 `DELETE`，所以无法通过接口删除额外注册账号；重置演示数据时会保留这些账号。
- 密码以明文形式保存在 MockAPI.io 的 `user` 资源中，仅用于教学演示，真实项目必须使用后端认证与哈希密码。
- 富文本编辑器基于 `contentEditable` + `execCommand`，适合课程设计；生产项目建议使用 Tiptap、Quill 等成熟方案。
- 图片上传仅支持填写图片地址，未接入文件上传服务。
- 没有真实业务后端与正式鉴权，MockAPI.io 只提供通用 REST CRUD。
- PWA 离线能力暂未实现。
- Create React App 5 已进入维护模式；本项目按课程要求使用 CRA + Webpack，后续可考虑迁移到当前主流的构建工具。
- Create React App 5 与较新版 Webpack 5 在 Node 24 下执行 `npm start` 时可能输出资产路径相关的 warning 并显示 “Compiled with warnings”，开发服务器仍可正常访问；生产构建 `npm run build` 与 `npm run preview` 不受影响。

## 十四、报告与截图

- `report/202531116020260袁铭杰软件开发基础课程设计（react）.docx`：官方模板合并完整版（任务书、答辩记录表、报告封面、目录与详细报告正文）
- `report/202531116020260袁铭杰软件开发基础课程设计（react）.pdf`：上述完整版的 PDF（47 页）
- `report/课程设计报告-墨记博客.docx` / `.pdf`：同内容副本，便于沿用旧文件名
- `report/assets/01-home-light.png`：首页（浅色主题）
- `report/assets/02-home-dark.png`：首页（暗色主题）
- `report/assets/03-auth.png`：登录/注册页
- `report/assets/04-write.png`：写文章页（富文本编辑器）
- `report/assets/05-post-detail.png`：文章详情页
- `report/assets/06-home-search.png`：搜索与关键词高亮
- `report/assets/07-archive.png`：归档与图表
- `report/assets/08-about.png`：个人中心
- `report/assets/09-not-found.png`：404 页面
- `report/assets/10-mobile-home.png`：移动端首页
- `report/assets/11-mobile-drawer.png`：移动端抽屉菜单
- `report/assets/12-home-registered.png`：注册后首页
