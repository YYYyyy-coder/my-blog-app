/**
 * 浏览器本地存储键定义
 * ------------------------------------------------------------
 * 用户与文章数据保存在 MockAPI.io 云端资源中；
 * 这里只保留登录会话、主题与已读记录等浏览器端状态。
 * users / posts 两个键仅用于兼容清理旧版本缓存。
 */
export const STORAGE_KEYS = {
  users: 'my-blog-users-v1',
  posts: 'my-blog-posts-v1',
  currentUserLocal: 'my-blog-current-user-local',
  currentUserSession: 'my-blog-current-user-session',
  theme: 'my-blog-theme',
  viewedPosts: 'my-blog-viewed-posts',
}
