/**
 * 主布局：页眉 + 内容区 + 页脚
 */
import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'

const { Content } = Layout

export default function MainLayout() {
  return (
    <Layout className="app-shell">
      <Header />
      <Content className="app-content">
        <Outlet />
      </Content>
      <Footer />
    </Layout>
  )
}
