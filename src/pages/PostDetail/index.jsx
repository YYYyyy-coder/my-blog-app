/**
 * 文章详情页
 * 展示完整文章内容、作者与阅读信息，并提供编辑/删除与相关文章。
 */
import { useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  App as AntdApp,
  Avatar,
  Button,
  Divider,
  Popconfirm,
  Result,
  Space,
  Tag,
} from 'antd'
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  FolderOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { getCategoryMeta } from '../../api/mockData'
import { STORAGE_KEYS } from '../../api/storage'
import { useAuth } from '../../context/AuthContext'
import { useBlog } from '../../context/BlogContext'
import { getReadingMinutes } from '../../utils/helpers'
import PostCard from '../../components/PostCard'

export default function PostDetail() {
  const { id } = useParams()
  const { posts, incrementViews, deletePost } = useBlog()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { message } = AntdApp.useApp()

  const post = posts.find((item) => item.id === id)
  const currentId = post?.id
  const currentCategory = post?.category

  // 同一会话内每篇文章只计一次阅读量，避免开发模式 StrictMode 重复执行
  useEffect(() => {
    if (!currentId) return
    try {
      const raw = sessionStorage.getItem(STORAGE_KEYS.viewedPosts)
      const viewed = raw ? JSON.parse(raw) : []
      if (!viewed.includes(currentId)) {
        sessionStorage.setItem(
          STORAGE_KEYS.viewedPosts,
          JSON.stringify([...viewed.slice(-199), currentId]),
        )
        incrementViews(currentId)
      }
    } catch {
      /* ignore */
    }
  }, [currentId, incrementViews])

  const relatedPosts = useMemo(() => {
    if (!post) return []
    return posts
      .filter((item) => item.id !== post.id && item.category === currentCategory)
      .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf())
      .slice(0, 3)
  }, [posts, post, currentCategory])

  if (!post) {
    return (
      <div className="page">
        <Result
          status="404"
          title="文章不存在"
          subTitle="这篇文章可能已经被删除，或者链接地址有误。"
          extra={
            <Button type="primary" onClick={() => navigate('/')}>
              回到首页
            </Button>
          }
        />
      </div>
    )
  }

  const meta = getCategoryMeta(post.category)
  const canManage =
    user && (user.role === 'admin' || user.username === post.author)

  const goBack = () => {
    if (window.history.length > 1) navigate(-1)
    else navigate('/')
  }

  const handleDelete = async () => {
    try {
      await deletePost(post.id)
      message.success('文章已删除')
      navigate('/')
    } catch (error) {
      message.error(error.message || '删除失败，请稍后重试')
    }
  }

  return (
    <div className="post-detail-page">
      <article className="post-detail">
        <div className="post-detail-top">
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={goBack}>
            返回
          </Button>
          {canManage && (
            <Space wrap>
              <Button
                icon={<EditOutlined />}
                onClick={() => navigate(`/edit/${post.id}`)}
              >
                编辑文章
              </Button>
              <Popconfirm
                title="删除这篇文章？"
                description="删除后无法恢复，确定继续吗？"
                okText="删除"
                cancelText="取消"
                okButtonProps={{ danger: true }}
                onConfirm={handleDelete}
              >
                <Button danger icon={<DeleteOutlined />}>
                  删除文章
                </Button>
              </Popconfirm>
            </Space>
          )}
        </div>

        <header className="post-detail-header">
          <div className="post-detail-tags">
            <Tag color={meta.color} className="category-tag">
              {meta.emoji} {post.category}
            </Tag>
            {(post.tags || []).map((tag) => (
              <Tag key={tag} className="tag-chip">
                #{tag}
              </Tag>
            ))}
          </div>

          <h1 className="post-detail-title">{post.title}</h1>

          <div className="post-detail-meta">
            <Avatar
              size={40}
              src={post.authorAvatar}
              style={{ backgroundColor: '#2f6fed', flexShrink: 0 }}
            >
              {post.authorName?.[0]}
            </Avatar>
            <div>
              <div className="meta-author">{post.authorName}</div>
              <div className="meta-sub">
                <span>
                  <CalendarOutlined />{' '}
                  {dayjs(post.date).format('YYYY年MM月DD日 HH:mm')}
                </span>
                <span>
                  <ClockCircleOutlined /> {getReadingMinutes(post.content)} 分钟阅读
                </span>
                <span>
                  <EyeOutlined /> {post.views || 0} 次阅读
                </span>
              </div>
            </div>
          </div>
        </header>

        {post.summary && <p className="post-detail-summary">{post.summary}</p>}

        <div
          className="post-content"
          dangerouslySetInnerHTML={{ __html: post.content || '' }}
        />

        <Divider />

        <div className="post-detail-footer">
          <span className="post-detail-footer-tags">
            <FolderOutlined /> {(post.tags || []).map((tag) => `#${tag}`).join('  ') || '暂无标签'}
          </span>
          {post.updatedAt && post.updatedAt !== post.date && (
            <span>最后编辑于 {dayjs(post.updatedAt).format('YYYY-MM-DD HH:mm')}</span>
          )}
        </div>
      </article>

      {relatedPosts.length > 0 && (
        <section className="related-section">
          <h2 className="section-title">相关文章</h2>
          <div className="post-list">
            {relatedPosts.map((item) => (
              <PostCard key={item.id} post={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
