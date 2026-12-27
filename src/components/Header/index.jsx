/**
 * 页眉组件
 * ------------------------------------------------------------
 * 包含品牌 Logo、主导航、主题切换、用户菜单，以及移动端抽屉菜单。
 */
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  App as AntdApp,
  Avatar,
  Button,
  Drawer,
  Dropdown,
  Tooltip,
} from 'antd'
import {
  EditOutlined,
  FolderOpenOutlined,
  HomeOutlined,
  LoginOutlined,
  LogoutOutlined,
  MenuOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Layout } from 'antd'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

const NAV_ITEMS = [
  { to: '/', label: '首页', icon: <HomeOutlined />, end: true },
  { to: '/archive', label: '归档', icon: <FolderOpenOutlined /> },
  { to: '/write', label: '写文章', icon: <EditOutlined /> },
  { to: '/about', label: '我的', icon: <UserOutlined /> },
]

export default function Header() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const { message } = AntdApp.useApp()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const closeDrawer = () => setDrawerOpen(false)

  const userMenuItems = [
    {
      key: 'about',
      icon: <UserOutlined />,
      label: (
        <Link to="/about" onClick={closeDrawer}>
          个人中心
        </Link>
      ),
    },
    {
      key: 'write',
      icon: <EditOutlined />,
      label: (
        <Link to="/write" onClick={closeDrawer}>
          写文章
        </Link>
      ),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ]

  const handleUserMenuClick = ({ key }) => {
    if (key === 'logout') {
      logout()
      message.success('已退出登录')
      navigate('/')
    }
  }

  const goLogin = () => {
    closeDrawer()
    navigate('/auth', { state: { from: location } })
  }

  return (
    <Layout.Header className="app-header">
      <div className="header-inner">
        <Link to="/" className="brand" onClick={closeDrawer} aria-label="墨记博客首页">
          <span className="brand-mark">墨</span>
          <span className="brand-name">
            墨记<span className="brand-en">Blog</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="主导航">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Tooltip title={isDark ? '切换到浅色模式' : '切换到深色模式'}>
            <Button
              type="text"
              shape="circle"
              className="icon-btn"
              icon={isDark ? <SunOutlined /> : <MoonOutlined />}
              onClick={toggleTheme}
              aria-label="切换主题"
            />
          </Tooltip>

          {user ? (
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              trigger={['click']}
              placement="bottomRight"
            >
              <Button type="text" className="user-trigger">
                <Avatar
                  size={28}
                  src={user.profile?.avatar}
                  style={{ backgroundColor: '#2f6fed', flexShrink: 0 }}
                >
                  {user.profile?.name?.[0] || user.username?.[0]}
                </Avatar>
                <span className="user-trigger-name">
                  {user.profile?.name || user.username}
                </span>
              </Button>
            </Dropdown>
          ) : (
            <Button
              type="primary"
              className="login-btn"
              icon={<LoginOutlined />}
              onClick={goLogin}
            >
              登录
            </Button>
          )}

          <Button
            type="text"
            shape="circle"
            className="mobile-menu-btn"
            icon={<MenuOutlined />}
            onClick={() => setDrawerOpen(true)}
            aria-label="打开菜单"
          />
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        placement="right"
        width={280}
        title={
          <span className="drawer-brand">
            <span className="brand-mark">墨</span> 墨记 Blog
          </span>
        }
      >
        <nav className="drawer-nav" aria-label="移动端导航">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeDrawer}
              className={({ isActive }) => `drawer-link${isActive ? ' active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="drawer-footer">
          {user ? (
            <>
              <div className="drawer-user">
                <Avatar size={40} src={user.profile?.avatar} style={{ backgroundColor: '#2f6fed' }}>
                  {user.profile?.name?.[0] || user.username?.[0]}
                </Avatar>
                <div>
                  <div className="drawer-user-name">{user.profile?.name || user.username}</div>
                  <div className="drawer-user-role">
                    {user.role === 'admin' ? '管理员' : '普通用户'}
                  </div>
                </div>
              </div>
              <Button
                danger
                block
                icon={<LogoutOutlined />}
                onClick={() => {
                  logout()
                  closeDrawer()
                  message.success('已退出登录')
                  navigate('/')
                }}
              >
                退出登录
              </Button>
            </>
          ) : (
            <Button type="primary" block icon={<LoginOutlined />} onClick={goLogin}>
              登录 / 注册
            </Button>
          )}
        </div>
      </Drawer>
    </Layout.Header>
  )
}
