/**
 * 文章上下文（BlogContext）
 * ------------------------------------------------------------
 * 管理文章列表的增删改查与阅读量统计。
 * 文章数据全部来自 MockAPI.io 的 posts 资源，
 * Context 负责在接口成功后同步 React 状态与加载/错误状态。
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

const BlogContext = createContext(null)

export function BlogProvider({ children }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // 首次进入应用时，从 MockAPI.io 拉取文章列表
  useEffect(() => {
    let active = true
    setLoading(true)
    mockApi
      .getPosts()
      .then((list) => {
        if (!active) return
        setPosts(list)
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'MockAPI 数据加载失败')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  /** 发布新文章 */
  const createPost = useCallback(async (data, author) => {
    const newPost = await mockApi.createPost(data, author)
    setPosts((prev) => [newPost, ...prev])
    return newPost
  }, [])

  /** 编辑文章 */
  const updatePost = useCallback(async (id, patch) => {
    const updated = await mockApi.updatePost(id, patch)
    setPosts((prev) =>
      prev.map((post) => (post.id === updated.id ? updated : post)),
    )
    return updated
  }, [])

  /** 删除文章 */
  const deletePost = useCallback(async (id) => {
    const result = await mockApi.deletePost(id)
    setPosts((prev) => prev.filter((post) => post.id !== result.id))
    return result
  }, [])

  /** 阅读量 +1 */
  const incrementViews = useCallback(async (id) => {
    try {
      const updated = await mockApi.incrementViews(id)
      setPosts((prev) =>
        prev.map((post) => (post.id === updated.id ? updated : post)),
      )
      return updated
    } catch (error) {
      console.warn('更新阅读量失败', error)
      return null
    }
  }, [])

  /** 用户修改昵称/头像后，同步其文章上的作者信息 */
  const updateAuthorProfile = useCallback(async (username, profile) => {
    const updatedPosts = await mockApi.updateAuthorProfile(username, profile)
    setPosts(updatedPosts)
    return updatedPosts
  }, [])

  const value = useMemo(
    () => ({
      posts,
      loading,
      error,
      createPost,
      updatePost,
      deletePost,
      incrementViews,
      updateAuthorProfile,
    }),
    [
      posts,
      loading,
      error,
      createPost,
      updatePost,
      deletePost,
      incrementViews,
      updateAuthorProfile,
    ],
  )

  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>
}

/** 自定义 Hook，方便组件消费文章上下文 */
export function useBlog() {
  const context = useContext(BlogContext)
  if (!context) {
    throw new Error('useBlog 必须在 BlogProvider 内部使用')
  }
  return context
}
