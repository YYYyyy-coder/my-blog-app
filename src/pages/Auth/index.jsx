/**
 * 登录 / 注册页面
 * ------------------------------------------------------------
 * 使用 Ant Design Form 完成表单校验，登录成功后返回原访问页面。
 */
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  App as AntdApp,
  Button,
  Checkbox,
  Form,
  Input,
  Segmented,
} from 'antd'
import {
  LockOutlined,
  SmileOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useAuth } from '../../context/AuthContext'

export default function Auth() {
  const { user, login, register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const { message } = AntdApp.useApp()
  const [mode, setMode] = useState('login')
  const [submitting, setSubmitting] = useState(null)

  const from = location.state?.from
  const target =
    from && from.pathname && from.pathname !== '/auth'
      ? `${from.pathname}${from.search || ''}`
      : '/'

  // 已登录用户访问登录页时直接跳走
  if (user) {
    return <Navigate to={target} replace />
  }

  const handleLogin = async (values) => {
    setSubmitting('login')
    const result = await login(values)
    setSubmitting(null)
    if (!result.ok) {
      message.error(result.message)
      return
    }
    message.success(
      `欢迎回来，${result.user.profile?.name || result.user.username}`,
    )
    navigate(target, { replace: true })
  }

  const handleRegister = async (values) => {
    setSubmitting('register')
    const result = await register({
      username: values.username,
      password: values.password,
      nickname: values.nickname,
    })
    setSubmitting(null)
    if (!result.ok) {
      message.error(result.message)
      return
    }
    message.success('注册成功，已为你自动登录')
    navigate(target, { replace: true })
  }

  return (
    <div className="auth-page">
      <div className="auth-panel">
        {/* 左侧品牌介绍 */}
        <aside className="auth-intro">
          <span className="auth-eyebrow">WELCOME TO 墨记 BLOG</span>
          <h1>把想法写下来，<br />让时间看见。</h1>
          <p>
            登录后可以发布、编辑文章，管理个人资料，并查看按年月归档的文章统计。
          </p>
          <ul className="auth-features">
            <li>
              <span>📝</span> 支持富文本的写作体验
            </li>
            <li>
              <span>🗂️</span> 按年月自动归档文章
            </li>
            <li>
              <span>📊</span> 文章与分类数据可视化
            </li>
            <li>
              <span>🔒</span> 私有路由保护，登录后返回原页面
            </li>
          </ul>
          <div className="auth-demo">
            <div className="auth-demo-title">演示账号</div>
            <div>普通用户：pigstar / 123456</div>
            <div>管理员：admin / admin123</div>
          </div>
        </aside>

        {/* 右侧表单 */}
        <div className="auth-card">
          <div className="auth-card-head">
            <h2>{mode === 'login' ? '登录账号' : '注册新账号'}</h2>
            <p>
              {mode === 'login' ? '还没有账号？' : '已经有账号了？'}
              <Button
                type="link"
                size="small"
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              >
                {mode === 'login' ? '立即注册' : '去登录'}
              </Button>
            </p>
          </div>

          <Segmented
            block
            size="large"
            className="auth-switch"
            value={mode}
            onChange={setMode}
            options={[
              { label: '登录', value: 'login' },
              { label: '注册', value: 'register' },
            ]}
          />

          {mode === 'login' ? (
            <Form
              name="loginForm"
              layout="vertical"
              size="large"
              initialValues={{ remember: true }}
              onFinish={handleLogin}
            >
              <Form.Item
                label="用户名"
                name="username"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 3, max: 20, message: '用户名长度为 3-20 个字符' },
                  {
                    pattern: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/,
                    message: '仅支持中英文、数字和下划线',
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="请输入用户名"
                  autoComplete="username"
                  allowClear
                />
              </Form.Item>

              <Form.Item
                label="密码"
                name="password"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, max: 20, message: '密码长度为 6-20 个字符' },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="请输入密码"
                  autoComplete="current-password"
                />
              </Form.Item>

              <Form.Item name="remember" valuePropName="checked">
                <Checkbox>记住我（保存在本地浏览器）</Checkbox>
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={submitting === 'login'}
              >
                登录
              </Button>
            </Form>
          ) : (
            <Form
              name="registerForm"
              layout="vertical"
              size="large"
              onFinish={handleRegister}
            >
              <Form.Item
                label="用户名"
                name="username"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 3, max: 20, message: '用户名长度为 3-20 个字符' },
                  {
                    pattern: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/,
                    message: '仅支持中英文、数字和下划线',
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="3-20 位中英文、数字或下划线"
                  autoComplete="username"
                  allowClear
                />
              </Form.Item>

              <Form.Item
                label="昵称（选填）"
                name="nickname"
                rules={[{ max: 20, message: '昵称不超过 20 个字符' }]}
              >
                <Input
                  prefix={<SmileOutlined />}
                  placeholder="展示在文章上的名字，默认使用用户名"
                  allowClear
                />
              </Form.Item>

              <Form.Item
                label="密码"
                name="password"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, max: 20, message: '密码长度为 6-20 个字符' },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="请输入 6-20 位密码"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item
                label="确认密码"
                name="confirm"
                dependencies={['password']}
                rules={[
                  { required: true, message: '请再次输入密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error('两次输入的密码不一致'))
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="请再次输入密码"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={submitting === 'register'}
              >
                注册并登录
              </Button>
            </Form>
          )}

          <div className="auth-demo-hint">
            演示账号：admin / admin123 · pigstar / 123456
          </div>
        </div>
      </div>
    </div>
  )
}
