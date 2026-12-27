/**
 * 根组件：配置 Ant Design 主题、全局上下文与路由
 */
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import {
  App as AntdApp,
  Button,
  ConfigProvider,
  Result,
  Spin,
  theme as antdTheme,
} from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { useTheme } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { BlogProvider, useBlog } from './context/BlogContext'
import MainLayout from './layouts/MainLayout'
import PrivateRoute from './components/PrivateRoute'
import Home from './pages/Home'

// 首屏之外的页面按需加载，减小首屏包体积
const Auth = lazy(() => import('./pages/Auth'))
const PostDetail = lazy(() => import('./pages/PostDetail'))
const WritePost = lazy(() => import('./pages/WritePost'))
const Archive = lazy(() => import('./pages/Archive'))
const About = lazy(() => import('./pages/About'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageLoading() {
  return (
    <div className="page-loading">
      <Spin size="large" tip="页面加载中…">
        <div style={{ width: 120, height: 80 }} />
      </Spin>
    </div>
  )
}

function lazyElement(element) {
  return <Suspense fallback={<PageLoading />}>{element}</Suspense>
}

/** 等待登录会话恢复与 MockAPI.io 文章加载完成后再渲染路由 */
function AppRoutes() {
  const { initializing } = useAuth()
  const { loading, error } = useBlog()

  if (initializing || loading) {
    return <PageLoading />
  }

  if (error) {
    return (
      <div className="page-loading">
        <Result
          status="warning"
          title="MockAPI.io 数据加载失败"
          subTitle={error}
          extra={
            <Button type="primary" onClick={() => window.location.reload()}>
              重新加载
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="posts/:id" element={lazyElement(<PostDetail />)} />
        <Route path="auth" element={lazyElement(<Auth />)} />
        <Route
          path="archive"
          element={<PrivateRoute>{lazyElement(<Archive />)}</PrivateRoute>}
        />
        <Route
          path="write"
          element={<PrivateRoute>{lazyElement(<WritePost />)}</PrivateRoute>}
        />
        <Route
          path="edit/:id"
          element={<PrivateRoute>{lazyElement(<WritePost />)}</PrivateRoute>}
        />
        <Route
          path="about"
          element={<PrivateRoute>{lazyElement(<About />)}</PrivateRoute>}
        />
        <Route path="*" element={lazyElement(<NotFound />)} />
      </Route>
    </Routes>
  )
}

export default function App() {
  const { isDark } = useTheme()

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#2f6fed',
          colorInfo: '#2f6fed',
          borderRadius: 10,
          colorBgLayout: 'transparent',
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', sans-serif",
          ...(isDark
            ? {
                colorBgContainer: '#161d27',
                colorBgElevated: '#1b2430',
                colorBorder: '#2b3646',
                colorBorderSecondary: '#242f3f',
              }
            : {}),
        },
      }}
    >
      <AntdApp>
        <AuthProvider>
          <BlogProvider>
            <AppRoutes />
          </BlogProvider>
        </AuthProvider>
      </AntdApp>
    </ConfigProvider>
  )
}
