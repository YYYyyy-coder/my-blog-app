/**
 * 页脚组件
 * 展示品牌信息、快捷导航、技术栈说明与“重置演示数据”入口。
 */
import { Link } from 'react-router-dom'
import { App as AntdApp, Button } from 'antd'
import { GithubOutlined, HeartFilled } from '@ant-design/icons'
import { reset } from '../../api/mockApi'

export default function Footer() {
  const { modal, message } = AntdApp.useApp()

  const handleReset = () => {
    modal.confirm({
      title: '重置演示数据？',
      content: '将清空云端文章并恢复预置文章与默认账号，同时退出当前登录（MockAPI.io 中额外注册的账号会保留）。',
      okText: '确认重置',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        await reset()
        message.success('已重置演示数据，正在刷新页面…')
        setTimeout(() => {
          window.location.href = '/'
        }, 400)
      },
    })
  }

  return (
    <footer className="app-footer">
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-brand">
            <span className="brand-mark">墨</span>
            <span>墨记 Blog</span>
          </div>
          <p className="footer-desc">
            用文字记录思考与生活。这是一个基于 React 19 + Ant Design 6 + Webpack 的
            纯前端博客课程设计，所有数据保存在浏览器本地。
          </p>
          <div className="footer-tech">
            <span className="tech-pill">React 19</span>
            <span className="tech-pill">Ant Design 6</span>
            <span className="tech-pill">React Router 7</span>
            <span className="tech-pill">Recharts</span>
            <span className="tech-pill">Webpack 5</span>
          </div>
        </div>

        <div className="footer-side">
          <div className="footer-links-title">快速导航</div>
          <div className="footer-links">
            <Link to="/">首页</Link>
            <Link to="/archive">文章归档</Link>
            <Link to="/write">写文章</Link>
            <Link to="/about">个人中心</Link>
          </div>
          <div className="footer-links-title" style={{ marginTop: 18 }}>
            关于项目
          </div>
          <div className="footer-links">
            <a href="https://github.com/" target="_blank" rel="noreferrer">
              <GithubOutlined /> 源码仓库
            </a>
            <a href="#top" onClick={(event) => event.preventDefault()}>
              Mock API 版本
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} 墨记博客 · 课程设计作品 · Made with{' '}
          <HeartFilled style={{ color: '#f472b6' }} /> React
        </span>
        <Button type="link" size="small" onClick={handleReset}>
          重置演示数据
        </Button>
      </div>
    </footer>
  )
}
