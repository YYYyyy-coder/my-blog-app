/**
 * 主题上下文（ThemeContext）
 * ------------------------------------------------------------
 * 管理明/暗主题切换，持久化到 localStorage，
 * 并在 <html> 上设置 data-theme 属性供自定义 CSS 变量使用。
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { STORAGE_KEYS } from '../api/storage'

const ThemeContext = createContext(null)

/** 首次访问时的默认主题：优先读取本地记录，其次跟随系统偏好 */
function getInitialMode() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.theme)
    if (stored === 'light' || stored === 'dark') return stored
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(getInitialMode)

  useEffect(() => {
    document.documentElement.dataset.theme = mode
    try {
      localStorage.setItem(STORAGE_KEYS.theme, mode)
    } catch {
      /* ignore */
    }
  }, [mode])

  const toggleTheme = useCallback(() => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const value = useMemo(
    () => ({ mode, isDark: mode === 'dark', toggleTheme }),
    [mode, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

/** 自定义 Hook，方便组件消费主题上下文 */
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme 必须在 ThemeProvider 内部使用')
  }
  return context
}
