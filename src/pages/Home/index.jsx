/**
 * 首页：Hero 展示 + 文章搜索、筛选、排序、分页列表
 */
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Button,
  Empty,
  Input,
  Pagination,
  Select,
  Tag,
} from 'antd'
import {
  FolderOpenOutlined,
  PlusOutlined,
  SearchOutlined,
  TagsOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { CATEGORIES } from '../../api/mockData'
import { useAuth } from '../../context/AuthContext'
import { useBlog } from '../../context/BlogContext'
import PostCard from '../../components/PostCard'
import { stripHtml } from '../../utils/helpers'

const PAGE_SIZE = 6

const SORT_OPTIONS = [
  { value: 'newest', label: '最新发布' },
  { value: 'oldest', label: '最早发布' },
  { value: 'hot', label: '阅读最多' },
]

export default function Home() {
  const { posts } = useBlog()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const keyword = searchParams.get('q') || ''
  const category = searchParams.get('category') || 'all'
  const tag = searchParams.get('tag') || ''
  const sortBy = searchParams.get('sort') || 'newest'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const [keywordInput, setKeywordInput] = useState(keyword)

  // 浏览器前进/后退导致 URL 变化时，同步搜索框内容
  useEffect(() => {
    setKeywordInput(keyword)
  }, [keyword])

  /** 更新 URL 查询参数（值为空或默认值时删除该参数） */
  const updateParam = (patch) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, value]) => {
      const isDefault =
        value === '' ||
        value === undefined ||
        value === null ||
        (key === 'category' && value === 'all') ||
        (key === 'sort' && value === 'newest') ||
        (key === 'page' && Number(value) === 1)
      if (isDefault) {
        next.delete(key)
      } else {
        next.set(key, String(value))
      }
    })
    setSearchParams(next)
  }

  const resetFilters = () => {
    setKeywordInput('')
    setSearchParams(new URLSearchParams())
  }

  const handleSearch = (value) => {
    const trimmed = (value || '').trim()
    setKeywordInput(trimmed)
    updateParam({ q: trimmed, page: 1 })
  }

  // 统计信息
  const stats = useMemo(() => {
    const categorySet = new Set(posts.map((post) => post.category).filter(Boolean))
    const tagSet = new Set(posts.flatMap((post) => post.tags || []))
    return {
      total: posts.length,
      categories: categorySet.size,
      tags: tagSet.size,
    }
  }, [posts])

  // 热门标签 Top 10
  const topTags = useMemo(() => {
    const counter = new Map()
    posts.forEach((post) => {
      ;(post.tags || []).forEach((item) => {
        counter.set(item, (counter.get(item) || 0) + 1)
      })
    })
    return Array.from(counter, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }, [posts])

  // 筛选 + 全文搜索 + 排序
  const filteredPosts = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    const list = posts.filter((post) => {
      if (category !== 'all' && post.category !== category) return false
      if (tag && !(post.tags || []).includes(tag)) return false
      if (kw) {
        const haystack = [
          post.title,
          post.summary,
          stripHtml(post.content),
          post.authorName,
          post.category,
          ...(post.tags || []),
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(kw)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') return dayjs(a.date).valueOf() - dayjs(b.date).valueOf()
      if (sortBy === 'hot') return (b.views || 0) - (a.views || 0)
      return dayjs(b.date).valueOf() - dayjs(a.date).valueOf()
    })
  }, [posts, keyword, category, tag, sortBy])

  const total = filteredPosts.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedPosts = filteredPosts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  )

  const hasFilter = keyword || category !== 'all' || tag || sortBy !== 'newest'

  return (
    <div className="home-page">
      {/* 首屏 Hero */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">REACT 19 · ANT DESIGN 6 · MOCK BLOG</span>
          <h1 className="hero-title">
            记录思考，
            <br />
            <span className="hero-accent">沉淀成长。</span>
          </h1>
          <p className="hero-desc">
            这里是墨记博客 —— 一个用 React 19 与 Ant Design 6 打造的纯前端博客系统。
            写技术、记生活，也收藏每一次认真思考的瞬间。
          </p>
          <div className="hero-actions">
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={() => navigate(user ? '/write' : '/auth')}
            >
              {user ? '开始写作' : '登录后开始写作'}
            </Button>
            <Button
              size="large"
              icon={<FolderOpenOutlined />}
              onClick={() => navigate('/archive')}
            >
              浏览归档
            </Button>
          </div>
          <div className="hero-stats">
            <div>
              <strong>{stats.total}</strong>
              <span>篇文章</span>
            </div>
            <div>
              <strong>{stats.categories}</strong>
              <span>个分类</span>
            </div>
            <div>
              <strong>{stats.tags}</strong>
              <span>个标签</span>
            </div>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <span className="hero-orb orb-one" />
          <span className="hero-orb orb-two" />
          <div className="hero-panel">
            <div className="hero-panel-bar">
              <span />
              <span />
              <span />
            </div>
            <pre className="hero-code">{`function Blog() {
  const [posts] = useState(mockPosts)

  return (
    <Story posts={posts} />
  )
}`}</pre>
          </div>
          <span className="hero-chip chip-react">⚛️ React 19</span>
          <span className="hero-chip chip-antd">🎨 Ant Design 6</span>
          <span className="hero-chip chip-webpack">📦 Webpack 5</span>
        </div>
      </section>

      {/* 文章列表区 */}
      <section className="home-list">
        <div className="section-head">
          <div>
            <h2 className="section-title">
              {keyword ? `搜索“${keyword}”` : '最新文章'}
            </h2>
            <p className="section-subtitle">
              共 {total} 篇文章
              {category !== 'all' ? ` · 分类：${category}` : ''}
              {tag ? ` · 标签：#${tag}` : ''}
            </p>
          </div>
        </div>

        <div className="filter-bar">
          <Input.Search
            className="search-input"
            size="large"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索标题、摘要、标签或正文…"
            value={keywordInput}
            onChange={(event) => {
              const value = event.target.value
              setKeywordInput(value)
              if (!value) updateParam({ q: '', page: 1 })
            }}
            onSearch={handleSearch}
          />
          <Select
            className="filter-select"
            size="large"
            value={category}
            onChange={(value) => updateParam({ category: value, page: 1 })}
            options={[
              { value: 'all', label: '全部分类' },
              ...CATEGORIES.map((item) => ({
                value: item.key,
                label: `${item.emoji} ${item.key}`,
              })),
            ]}
          />
          <Select
            className="filter-select sort-select"
            size="large"
            value={sortBy}
            onChange={(value) => updateParam({ sort: value, page: 1 })}
            options={SORT_OPTIONS}
          />
          {hasFilter && (
            <Button type="link" className="clear-filter-btn" onClick={resetFilters}>
              清除筛选
            </Button>
          )}
        </div>

        {topTags.length > 0 && (
          <div className="tag-row">
            <span className="tag-row-label">
              <TagsOutlined /> 热门标签
            </span>
            {topTags.map((item) => (
              <Tag
                key={item.name}
                color={tag === item.name ? 'blue' : 'default'}
                className="tag-cloud-item"
                onClick={() => updateParam({ tag: tag === item.name ? '' : item.name, page: 1 })}
              >
                #{item.name}
                <span className="tag-count">{item.count}</span>
              </Tag>
            ))}
          </div>
        )}

        {pagedPosts.length > 0 ? (
          <>
            <div className="post-list">
              {pagedPosts.map((post) => (
                <PostCard key={post.id} post={post} keyword={keyword} />
              ))}
            </div>
            <div className="pagination-wrap">
              <Pagination
                current={safePage}
                pageSize={PAGE_SIZE}
                total={total}
                showSizeChanger={false}
                showTotal={(count) => `共 ${count} 篇`}
                onChange={(nextPage) => {
                  updateParam({ page: nextPage })
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </div>
          </>
        ) : (
          <div className="empty-wrap">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="没有找到相关文章，换个关键词或筛选条件试试吧"
            >
              <Button onClick={resetFilters}>清除筛选条件</Button>
            </Empty>
          </div>
        )}
      </section>
    </div>
  )
}
