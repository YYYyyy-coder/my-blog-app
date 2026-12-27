/**
 * 归档项组件
 * 在归档页的时间线中展示单篇文章的标题、时间、分类与标签。
 */
import { Link } from 'react-router-dom'
import { Tag } from 'antd'
import { EyeOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getCategoryMeta } from '../../api/mockData'

export default function ArchiveItem({ post }) {
  const meta = getCategoryMeta(post.category)

  return (
    <div className="archive-post">
      <div className="archive-post-head">
        <Link to={`/posts/${post.id}`} className="archive-post-title">
          {post.title}
        </Link>
        <span className="archive-post-time">
          {dayjs(post.date).format('MM-DD HH:mm')}
        </span>
      </div>
      <div className="archive-post-meta">
        <Tag color={meta.color} className="archive-tag">
          {meta.emoji} {post.category}
        </Tag>
        {(post.tags || []).slice(0, 3).map((tag) => (
          <Tag key={tag} className="tag-chip">
            #{tag}
          </Tag>
        ))}
        <span className="archive-views">
          <EyeOutlined /> {post.views || 0}
        </span>
      </div>
    </div>
  )
}
