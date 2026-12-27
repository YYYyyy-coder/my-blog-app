/**
 * 私有路由守卫
 * ------------------------------------------------------------
 * 未登录用户访问受保护页面时，重定向到登录页，
 * 并把原本要访问的地址保存在 location.state.from 中，
 * 登录成功后可以跳回原页面。
 */
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PrivateRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }

  return children
}
