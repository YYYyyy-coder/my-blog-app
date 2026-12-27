/**
 * 将 src/api/mockData.js 中的预置数据导入 MockAPI.io
 * ------------------------------------------------------------
 * 会清空并重建 posts 资源，并对 user 资源执行按用户名 upsert
 * （当前 MockAPI.io 项目的 user 资源不支持 DELETE，额外账号会保留）。
 * 配置默认读取项目根目录 .env，也可用环境变量覆盖：
 *   MOCKAPI_BASE_URL、MOCKAPI_USERS_RESOURCE、MOCKAPI_POSTS_RESOURCE
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { mockPosts, mockUsers } from '../src/api/mockData.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function readEnv() {
  const envPath = path.join(ROOT, '.env')
  if (!fs.existsSync(envPath)) return {}
  const result = {}
  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) return
      const index = trimmed.indexOf('=')
      if (index === -1) return
      result[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim()
    })
  return result
}

const env = readEnv()
const BASE_URL = (
  process.env.MOCKAPI_BASE_URL ||
  env.REACT_APP_MOCKAPI_BASE_URL ||
  'https://6b3082f43e2ec0070e9d7ab7.mockapi.io/api/v1'
).replace(/\/+$/, '')
const USERS_RESOURCE =
  process.env.MOCKAPI_USERS_RESOURCE || env.REACT_APP_MOCKAPI_USERS_RESOURCE || 'user'
const POSTS_RESOURCE =
  process.env.MOCKAPI_POSTS_RESOURCE || env.REACT_APP_MOCKAPI_POSTS_RESOURCE || 'posts'

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`HTTP ${response.status} ${path}: ${text}`)
  }
  if (response.status === 204) return null
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

function toCloudUser(user) {
  const profile = user.profile || {}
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

function toCloudPost(post) {
  const { id, ...rest } = post
  return rest
}

async function main() {
  console.log('MockAPI.io:', BASE_URL)
  console.log('使用资源:', USERS_RESOURCE, '/', POSTS_RESOURCE)

  const [oldUsers, oldPosts] = await Promise.all([
    request(`/${USERS_RESOURCE}`),
    request(`/${POSTS_RESOURCE}`),
  ])
  console.log(`云端现有数据：${oldUsers.length} 个用户，${oldPosts.length} 篇文章`)

  // MockAPI.io 的 user 资源在当前项目中不支持 DELETE，这里采用按用户名 upsert：
  // 已存在的用户直接 PUT 覆盖，没有用户名的旧记录按顺序复用，不够再 POST。
  for (const item of oldPosts) {
    await request(`/${POSTS_RESOURCE}/${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
    })
  }
  console.log(`已清理 ${oldPosts.length} 篇旧文章`)

  const availableUsers = [...oldUsers]
  const usedIds = new Set()
  for (const user of mockUsers) {
    let existing = availableUsers.find(
      (item) =>
        !usedIds.has(item.id) &&
        String(item.username).toLowerCase() === user.username.toLowerCase(),
    )
    if (!existing) {
      existing = availableUsers.find((item) => !usedIds.has(item.id))
    }

    if (existing) {
      const updated = await request(
        `/${USERS_RESOURCE}/${encodeURIComponent(existing.id)}`,
        {
          method: 'PUT',
          body: JSON.stringify(toCloudUser(user)),
        },
      )
      usedIds.add(existing.id)
      console.log(`已更新用户：${updated.username} (id=${updated.id})`)
    } else {
      const created = await request(`/${USERS_RESOURCE}`, {
        method: 'POST',
        body: JSON.stringify(toCloudUser(user)),
      })
      usedIds.add(created.id)
      console.log(`已创建用户：${created.username} (id=${created.id})`)
    }
  }

  for (const post of mockPosts) {
    const created = await request(`/${POSTS_RESOURCE}`, {
      method: 'POST',
      body: JSON.stringify(toCloudPost(post)),
    })
    console.log(`已创建文章：${created.title} (id=${created.id})`)
  }

  const [users, posts] = await Promise.all([
    request(`/${USERS_RESOURCE}`),
    request(`/${POSTS_RESOURCE}`),
  ])
  console.log(`完成：users=${users.length}，posts=${posts.length}`)
}

main().catch((error) => {
  console.error('导入 MockAPI.io 失败：', error)
  process.exit(1)
})
