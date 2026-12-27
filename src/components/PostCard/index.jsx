/**
 * 文章卡片组件
 * 用于首页、相关文章等列表场景，展示封面、标题、摘要、标签、作者与操作按钮。
 */
import { Link, useNavigate } from 'react-router-dom'
import {
  App as AntdApp,
  Avatar,
  Button,
  Card,
  Popconfirm,
  Space,
  Tag,
  Tooltip,
} from 'antd'
import {
  ClockCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { getCategoryMeta } from '../../api/mockData'
import { useAuth } from '../../context/AuthContext'
import { useBlog } from '../../context/BlogContext'
import { getReadingMinutes } from '../../utils/helpers'
import Highlight from '../Highlight'

export default function PostCard({ post, keyword = '' }) {
  const { user } = useAuth()
  const { deletePost } = useBlog()
  const navigate = useNavigate()
  const { message } = AntdApp.useApp()

  const meta = getCategoryMeta(post.category)
  const canManage =
    user && (user.role === 'admin' || user.username === post.author)

  const handleDelete = async () => {
    try {
      await deletePost(post.id)
      message.success('文章已删除')
    } catch (error) {
      message.error(error.message || '删除失败，请稍后重试')
    }
  }

  return (
    <Card className="post-card" styles={{ body: { padding: 0 } }}>
      <div className="post-card-inner">
        <Link
          to={`/posts/${post.id}`}
          className="post-cover"
          style={{ background: meta.gradient }}
          aria-label={`阅读：${post.title}`}
        >
          <span className="post-cover-emoji">{meta.emoji}</span>
          <span className="post-cover-bottom">
            <span className="post-cover-category">{meta.key}</span>
            <span className="post-cover-read">
              <ClockCircleOutlined /> {getReadingMinutes(post.content)} 分钟
            </span>
          </span>
        </Link>

        <div className="post-card-body">
          <div className="post-card-top">
            <Tag color={meta.color} className="category-tag">
              {meta.emoji} {post.category}
            </Tag>
            <span className="post-card-date">
              {dayjs(post.date).format('YYYY-MM-DD')}
            </span>
          </div>

          <Link to={`/posts/${post.id}`} className="post-title">
            <Highlight text={post.title} keyword={keyword} />
          </Link>

          <p className="post-summary">
            <Highlight text={post.summary || ''} keyword={keyword} />
          </p>

          <div className="post-card-footer">
            <div className="post-meta">
              <Avatar
                size={26}
                src={post.authorAvatar}
                style={{ backgroundColor: '#2f6fed' }}
              >
                {post.authorName?.[0]}
              </Avatar>
              <span className="post-author">{post.authorName}</span>
              <span className="meta-dot">·</span>
              <span className="post-views">
                <EyeOutlined /> {post.views || 0}
              </span>
            </div>

            <div className="post-card-right">
              <div className="post-tags">
                {(post.tags || []).slice(0, 3).map((tag) => (
                  <Tag key={tag} className="tag-chip">
                    #{tag}
                  </Tag>
                ))}
              </div>

              {canManage && (
                <Space size={2}>
                  <Tooltip title="编辑文章">
                    <Button
                      type="text"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => navigate(`/edit/${post.id}`)}
                      aria-label="编辑文章"
                    />
                  </Tooltip>
                  <Popconfirm
                    title="删除这篇文章？"
                    description="删除后无法恢复，确定继续吗？"
                    okText="删除"
                    cancelText="取消"
                    okButtonProps={{ danger: true }}
                    onConfirm={handleDelete}
                  >
                    <Tooltip title="删除文章">
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        aria-label="删除文章"
                      />
                    </Tooltip>
                  </Popconfirm>
                </Space>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
