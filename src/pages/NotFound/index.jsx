/**
 * 404 页面
 */
import { Button, Result } from 'antd'
import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="page not-found-page">
      <Result
        status="404"
        title="404"
        subTitle="抱歉，你访问的页面不存在，可能已被移除或地址输入有误。"
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            回到首页
          </Button>
        }
      />
    </div>
  )
}
