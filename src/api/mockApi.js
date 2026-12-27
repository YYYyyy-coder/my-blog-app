/**
 * Mock API 层（MockAPI.io 云端版）
 * ------------------------------------------------------------
 * 使用 MockAPI.io 提供的 REST 接口模拟后端：
 *  - 用户资源：/user
 *  - 文章资源：/posts
 * 所有接口返回 Promise；登录校验、注册与个人资料维护仍在前端组合完成。
 * 登录会话、主题与已读记录保存在浏览器本地，其余数据都以 MockAPI.io 为准。
 */
import {
  defaultAboutInfoTemplate,
  mockPosts,
  mockUsers,
} from './mockData'
import { STORAGE_KEYS } from './storage'

const API_BASE_URL = (
  process.env.REACT_APP_MOCKAPI_BASE_URL ||
  'https://6b3082f43e2ec0070e9d7ab7.mockapi.io/api/v1'
).replace(/\/+$/, '')

const USERS_RESOURCE = process.env.REACT_APP_MOCKAPI_USERS_RESOURCE || 'user'
const POSTS_RESOURCE = process.env.REACT_APP_MOCKAPI_POSTS_RESOURCE || 'posts'

/** Mock API 统一错误类型 */
export class MockApiError extends Error {
  constructor(message, code = 'MOCK_API_ERROR', status = 0) {
    super(message)
    this.name = 'MockApiError'
    this.code = code
    this.status = status
  }
}

function normalizeUsername(username) {
  return String(username || '').trim()
}

/** 统一请求封装：拼接 Base URL、处理 JSON 与 HTTP 错误 */
async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch (error) {
    throw new MockApiError(
      '无法连接 MockAPI.io，请检查网络连接后重试',
      'NETWORK_ERROR',
    )
  }

  if (!response.ok) {
    let detail = ''
    try {
      detail = await response.text()
    } catch {
      /* ignore */
    }
    const message =
      response.status === 404
        ? '请求的资源不存在（HTTP 404）'
        : `MockAPI.io 请求失败（HTTP ${response.status}）${detail ? `：${detail}` : ''}`
    throw new MockApiError(message, 'HTTP_ERROR', response.status)
  }

  if (response.status === 204) return null
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

// ---------------------------------------------------------------------------
// 用户数据格式转换
// ---------------------------------------------------------------------------
function mergeProfile(profile) {
  return { ...defaultAboutInfoTemplate, ...(profile || {}) }
}

/**
 * 转换成 MockAPI.io user 资源的保存格式。
 * 当前云资源同时存在扁平字段（name、avatar 等）、aboutInfo 与 profile，
 * 这里同时写入，兼容云端的资源字段设计。
 */
function toCloudUser(user) {
  const profile = mergeProfile(user.profile)
  return {
    username: user.username,
    password: user.password,
    role: user.role || 'user',
    name: profile.name,
    avatar: profile.avatar,
    intro: profile.intro,
    details: profile.details,
    email: profile.email,
    techStack: profile.techStack,
    aboutInfo: {
      interests: profile.interests,
      github: profile.github,
      linkedin: profile.linkedin,
      personalHomepage: profile.personalHomepage,
    },
    profile,
  }
}

/** 云端 user 记录 → 应用内安全用户对象（不含密码） */
function toSafeUser(raw) {
  if (!raw) return null
  const flatProfile = {
    ...defaultAboutInfoTemplate,
    name: raw.name || raw.username || defaultAboutInfoTemplate.name,
    avatar: raw.avatar || defaultAboutInfoTemplate.avatar,
    intro: raw.intro || defaultAboutInfoTemplate.intro,
    details: raw.details || defaultAboutInfoTemplate.details,
    email: raw.email || defaultAboutInfoTemplate.email,
    techStack: raw.techStack || defaultAboutInfoTemplate.techStack,
    interests:
      raw.aboutInfo?.interests ?? defaultAboutInfoTemplate.interests,
    github: raw.aboutInfo?.github ?? defaultAboutInfoTemplate.github,
    linkedin: raw.aboutInfo?.linkedin ?? defaultAboutInfoTemplate.linkedin,
    personalHomepage:
      raw.aboutInfo?.personalHomepage ??
      defaultAboutInfoTemplate.personalHomepage,
  }
  const profile =
    raw.profile && typeof raw.profile === 'object'
      ? { ...flatProfile, ...raw.profile }
      : flatProfile

  return {
    id: raw.id != null ? String(raw.id) : undefined,
    username: raw.username,
    role: raw.role || 'user',
    profile,
  }
}

// ---------------------------------------------------------------------------
// 文章数据格式转换
// ---------------------------------------------------------------------------
function toSafePost(raw) {
  return {
    ...raw,
    id: raw.id != null ? String(raw.id) : undefined,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    views: Number(raw.views) || 0,
  }
}

function postPayload(post) {
  const { id, ...rest } = post
  return rest
}

async function getRawPost(id) {
  try {
    return await request(`/${POSTS_RESOURCE}/${encodeURIComponent(id)}`)
  } catch (error) {
    if (error.status === 404) {
      throw new MockApiError('文章不存在', 'POST_NOT_FOUND', 404)
    }
    throw error
  }
}

// ---------------------------------------------------------------------------
// 用户接口
// ---------------------------------------------------------------------------

/** 获取用户列表（不含密码） */
export async function getUsers() {
  const users = await request(`/${USERS_RESOURCE}`)
  return (Array.isArray(users) ? users : []).map(toSafeUser)
}

/** 按用户名获取用户（用于刷新页面时恢复登录会话） */
export async function getUserByUsername(username) {
  const name = normalizeUsername(username)
  if (!name) return null
  const users = await request(`/${USERS_RESOURCE}`)
  const found = (Array.isArray(users) ? users : []).find(
    (item) => String(item.username || '').toLowerCase() === name.toLowerCase(),
  )
  return toSafeUser(found)
}

/** 登录：查询 user 资源并校验用户名与密码 */
export async function login({ username, password }) {
  const name = normalizeUsername(username)
  const users = await request(`/${USERS_RESOURCE}`)
  const found = (Array.isArray(users) ? users : []).find(
    (item) => String(item.username || '').toLowerCase() === name.toLowerCase(),
  )
  if (!found || found.password !== password) {
    throw new MockApiError('用户名或密码错误', 'AUTH_FAILED')
  }
  return { user: toSafeUser(found), message: '登录成功' }
}

/** 注册：检查重名后向 user 资源写入新用户 */
export async function register({ username, password, nickname }) {
  const name = normalizeUsername(username)
  const users = await request(`/${USERS_RESOURCE}`)
  const list = Array.isArray(users) ? users : []
  if (
    list.some(
      (item) => String(item.username || '').toLowerCase() === name.toLowerCase(),
    )
  ) {
    throw new MockApiError('该用户名已被注册', 'USERNAME_EXISTS')
  }

  const newUser = {
    username: name,
    password,
    role: 'user',
    profile: {
      ...defaultAboutInfoTemplate,
      name: nickname?.trim() || name,
      intro: '刚刚加入墨记博客，正在完善个人资料…',
    },
  }
  const created = await request(`/${USERS_RESOURCE}`, {
    method: 'POST',
    body: JSON.stringify(toCloudUser(newUser)),
  })
  return {
    user: toSafeUser(created),
    message: '注册成功，已为你自动登录',
  }
}

/** 更新用户个人资料 */
export async function updateProfile(username, patch) {
  const users = await request(`/${USERS_RESOURCE}`)
  const list = Array.isArray(users) ? users : []
  const found = list.find(
    (item) =>
      String(item.username || '').toLowerCase() ===
      normalizeUsername(username).toLowerCase(),
  )
  if (!found) {
    throw new MockApiError('用户不存在', 'USER_NOT_FOUND', 404)
  }

  const mergedProfile = { ...mergeProfile(found.profile), ...patch }
  const updated = await request(
    `/${USERS_RESOURCE}/${encodeURIComponent(found.id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(toCloudUser({ ...found, profile: mergedProfile })),
    },
  )
  return toSafeUser(updated)
}

// ---------------------------------------------------------------------------
// 文章接口
// ---------------------------------------------------------------------------

/** 获取文章列表 */
export async function getPosts() {
  const posts = await request(`/${POSTS_RESOURCE}`)
  return (Array.isArray(posts) ? posts : []).map(toSafePost)
}

/** 发布文章 */
export async function createPost(data, author) {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate(),
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  const newPost = {
    title: data.title.trim(),
    summary: data.summary?.trim() || '',
    content: data.content || '',
    category: data.category,
    tags: (data.tags || []).map((tag) => tag.trim()).filter(Boolean),
    author: author.username,
    authorName: author.profile?.name || author.username,
    authorAvatar: author.profile?.avatar || '/avatars/default.svg',
    date,
    updatedAt: date,
    views: 0,
  }
  const created = await request(`/${POSTS_RESOURCE}`, {
    method: 'POST',
    body: JSON.stringify(newPost),
  })
  return toSafePost(created)
}

/** 编辑文章 */
export async function updatePost(id, patch) {
  const current = await getRawPost(id)
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  const updatedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate(),
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  const merged = { ...current, ...patch, updatedAt }
  const updated = await request(
    `/${POSTS_RESOURCE}/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(postPayload(merged)),
    },
  )
  return toSafePost(updated)
}

/** 删除文章 */
export async function deletePost(id) {
  try {
    await request(`/${POSTS_RESOURCE}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
  } catch (error) {
    if (error.status === 404) {
      throw new MockApiError('文章不存在', 'POST_NOT_FOUND', 404)
    }
    throw error
  }
  return { id: String(id) }
}

/** 阅读量 +1（先读取再 PUT，MockAPI.io 不支持原子自增） */
export async function incrementViews(id) {
  const current = await getRawPost(id)
  const merged = { ...current, views: (Number(current.views) || 0) + 1 }
  const updated = await request(
    `/${POSTS_RESOURCE}/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(postPayload(merged)),
    },
  )
  return toSafePost(updated)
}

/** 用户修改昵称/头像后，同步其文章上的作者信息 */
export async function updateAuthorProfile(username, profile) {
  const posts = await request(`/${POSTS_RESOURCE}`)
  const list = Array.isArray(posts) ? posts : []
  const affected = list.filter((post) => post.author === username)
  await Promise.all(
    affected.map((post) =>
      request(`/${POSTS_RESOURCE}/${encodeURIComponent(post.id)}`, {
        method: 'PUT',
        body: JSON.stringify(
          postPayload({
            ...post,
            authorName: profile.name || post.authorName,
            authorAvatar: profile.avatar || post.authorAvatar,
          }),
        ),
      }),
    ),
  )
  return (await getPosts()).map((post) => post)
}

// ---------------------------------------------------------------------------
// 重置演示数据
// ---------------------------------------------------------------------------

/** 恢复预置文章与默认账号（MockAPI.io 的 user 资源不支持删除，额外账号会保留） */
export async function reset() {
  const posts = await request(`/${POSTS_RESOURCE}`)
  for (const post of Array.isArray(posts) ? posts : []) {
    await request(`/${POSTS_RESOURCE}/${encodeURIComponent(post.id)}`, {
      method: 'DELETE',
    })
  }

  const existingUsers = await request(`/${USERS_RESOURCE}`)
  const available = Array.isArray(existingUsers) ? [...existingUsers] : []
  const usedIds = new Set()
  for (const seed of mockUsers) {
    let existing = available.find(
      (item) =>
        !usedIds.has(item.id) &&
        String(item.username || '').toLowerCase() ===
          seed.username.toLowerCase(),
    )
    if (!existing) {
      existing = available.find((item) => !usedIds.has(item.id))
    }
    if (existing) {
      await request(`/${USERS_RESOURCE}/${encodeURIComponent(existing.id)}`, {
        method: 'PUT',
        body: JSON.stringify(toCloudUser(seed)),
      })
      usedIds.add(existing.id)
    } else {
      const created = await request(`/${USERS_RESOURCE}`, {
        method: 'POST',
        body: JSON.stringify(toCloudUser(seed)),
      })
      usedIds.add(created.id)
    }
  }

  for (const seed of mockPosts) {
    await request(`/${POSTS_RESOURCE}`, {
      method: 'POST',
      body: JSON.stringify(postPayload(seed)),
    })
  }

  try {
    localStorage.removeItem(STORAGE_KEYS.currentUserLocal)
    sessionStorage.removeItem(STORAGE_KEYS.currentUserSession)
    localStorage.removeItem(STORAGE_KEYS.viewedPosts)
    localStorage.removeItem(STORAGE_KEYS.users)
    localStorage.removeItem(STORAGE_KEYS.posts)
  } catch {
    /* ignore */
  }
  return { ok: true }
}

export default {
  getUsers,
  getUserByUsername,
  login,
  register,
  updateProfile,
  getPosts,
  createPost,
  updatePost,
  deletePost,
  incrementViews,
  updateAuthorProfile,
  reset,
}
