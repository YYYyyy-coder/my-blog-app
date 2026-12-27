/**
 * 认证上下文（AuthContext）
 * ------------------------------------------------------------
 * 使用 Context API + useState 统一管理用户状态：
 *  - login / register / logout
 *  - 页面刷新时从 MockAPI.io 恢复登录用户
 *  - 更新个人资料
 * 登录校验、注册与资料写入由 src/api/mockApi.js 调用 MockAPI.io 完成，
 * 本文件只负责维护 React 状态与浏览器会话。
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import * as mockApi from '../api/mockApi'
import { STORAGE_KEYS } from '../api/storage'

const AuthContext = createContext(null)

/** 从本地/会话存储读取登录用户名 */
function readCurrentUsername() {
  try {
    return (
      localStorage.getItem(STORAGE_KEYS.currentUserLocal) ||
      sessionStorage.getItem(STORAGE_KEYS.currentUserSession) ||
      null
    )
  } catch {
    return null
  }
}

/** 清除浏览器端的登录标识 */
function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEYS.currentUserLocal)
    sessionStorage.removeItem(STORAGE_KEYS.currentUserSession)
  } catch {
    /* ignore */
  }
}

/** 根据“记住我”把用户名存到 localStorage 或 sessionStorage */
function persistSession(username, remember) {
  try {
    localStorage.removeItem(STORAGE_KEYS.currentUserLocal)
    sessionStorage.removeItem(STORAGE_KEYS.currentUserSession)
    if (remember) {
      localStorage.setItem(STORAGE_KEYS.currentUserLocal, username)
    } else {
      sessionStorage.setItem(STORAGE_KEYS.currentUserSession, username)
    }
  } catch (error) {
    console.warn('保存登录状态失败', error)
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [initializing, setInitializing] = useState(true)

  // 页面刷新后：如果存在登录标识，就从 MockAPI.io 找到对应用户
  useEffect(() => {
    let active = true
    const restore = async () => {
      const username = readCurrentUsername()
      if (!username) {
        if (active) setInitializing(false)
        return
      }
      try {
        const restored = await mockApi.getUserByUsername(username)
        if (!active) return
        if (restored) {
          setUser(restored)
        } else {
          clearSession()
        }
      } catch (error) {
        console.warn('恢复登录状态失败', error)
        if (active) clearSession()
      } finally {
        if (active) setInitializing(false)
      }
    }
    restore()
    return () => {
      active = false
    }
  }, [])

  /** 登录：调用 Mock API 校验用户名与密码 */
  const login = useCallback(async ({ username, password, remember = true }) => {
    try {
      const result = await mockApi.login({ username, password })
      setUser(result.user)
      persistSession(result.user.username, remember)
      return { ok: true, user: result.user, message: result.message }
    } catch (error) {
      return { ok: false, message: error.message || '登录失败，请稍后重试' }
    }
  }, [])

  /** 注册：调用 Mock API 创建新用户并自动登录 */
  const register = useCallback(async ({ username, password, nickname }) => {
    try {
      const result = await mockApi.register({ username, password, nickname })
      setUser(result.user)
      persistSession(result.user.username, true)
      return { ok: true, user: result.user, message: result.message }
    } catch (error) {
      return { ok: false, message: error.message || '注册失败，请稍后重试' }
    }
  }, [])

  /** 退出登录 */
  const logout = useCallback(() => {
    setUser(null)
    clearSession()
  }, [])

  /** 更新当前用户资料 */
  const updateProfile = useCallback(
    async (patch) => {
      if (!user) return null
      try {
        const updated = await mockApi.updateProfile(user.username, patch)
        setUser(updated)
        return updated
      } catch (error) {
        console.warn('更新个人资料失败', error)
        return null
      }
    },
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      initializing,
      isLoggedIn: Boolean(user),
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, initializing, login, register, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** 自定义 Hook，方便组件消费认证上下文 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 内部使用')
  }
  return context
}
