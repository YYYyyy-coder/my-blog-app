/**
 * 个人中心页面
 * ------------------------------------------------------------
 * 左侧展示当前登录用户资料与个人统计，右侧提供资料编辑表单，
 * 下方列出“我的文章”，支持编辑与删除。
 */
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  App as AntdApp,
  Avatar,
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Form,
  Input,
  Popconfirm,
  Row,
  Space,
  Tag,
} from 'antd'
import {
  DeleteOutlined,
  EditOutlined,
  FireOutlined,
  GithubOutlined,
  LinkOutlined,
  MailOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
  TagsOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { useAuth } from '../../context/AuthContext'
import { useBlog } from '../../context/BlogContext'
import { splitTags, stringToColor } from '../../utils/helpers'

/** 链接字段校验：允许留空、'#' 或 http(s) 地址 */
const linkRule = {
  validator: (_, value) => {
    if (!value || value === '#') return Promise.resolve()
    if (/^https?:\/\//i.test(value)) return Promise.resolve()
    return Promise.reject(new Error('请输入以 http:// 或 https:// 开头的地址'))
  },
}

export default function About() {
  const { user, updateProfile } = useAuth()
  const { posts, updateAuthorProfile, deletePost } = useBlog()
  const navigate = useNavigate()
  const { message } = AntdApp.useApp()
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)

  const profile = user?.profile || {}

  // 用户资料变化时同步表单
  useEffect(() => {
    form.setFieldsValue(profile)
  }, [form, profile])

  const myPosts = useMemo(
    () =>
      posts
        .filter((post) => post.author === user?.username)
        .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()),
    [posts, user?.username],
  )

  const totalViews = myPosts.reduce((sum, post) => sum + (post.views || 0), 0)
  const techTags = splitTags(profile.techStack).filter((tag) => tag !== '暂无')
  const interestTags = splitTags(profile.interests).filter((tag) => tag !== '暂无')

  const handleSave = async (values) => {
    const payload = {
      ...values,
      name: values.name.trim(),
      github: values.github?.trim() || '#',
      linkedin: values.linkedin?.trim() || '#',
      personalHomepage: values.personalHomepage?.trim() || '#',
    }
    setSaving(true)
    try {
      const updated = await updateProfile(payload)
      if (!updated) {
        message.error('资料保存失败，请稍后重试')
        return
      }
      await updateAuthorProfile(user.username, payload)
      message.success('个人资料已更新')
    } catch (error) {
      message.error(error.message || '保存失败，请稍后重试')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (postId) => {
    try {
      await deletePost(postId)
      message.success('文章已删除')
    } catch (error) {
      message.error(error.message || '删除失败，请稍后重试')
    }
  }

  const linkButton = (href, label, icon) => {
    const valid = href && href !== '#'
    return (
      <Button
        icon={icon}
        href={valid ? href : undefined}
        target={valid ? '_blank' : undefined}
        rel="noreferrer"
        disabled={!valid}
      >
        {label}
      </Button>
    )
  }

  return (
    <div className="page about-page">
      <div className="page-head">
        <div>
          <h1 className="page-title">个人中心</h1>
          <p className="page-subtitle">管理你的昵称、头像与个人简介，这些信息会展示在文章上。</p>
        </div>
      </div>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={9}>
          <Card className="profile-card">
            <div className="profile-top">
              <Avatar
                size={88}
                src={profile.avatar}
                style={{ backgroundColor: stringToColor(profile.name) }}
              >
                {profile.name?.[0]}
              </Avatar>
              <div className="profile-name">
                {profile.name}
                <Tag color={user?.role === 'admin' ? 'gold' : 'blue'}>
                  {user?.role === 'admin' ? '管理员' : '普通用户'}
                </Tag>
              </div>
              <div className="profile-username">@{user?.username}</div>
              <p className="profile-intro">{profile.intro}</p>
            </div>

            <Divider />

            <div className="profile-stats">
              <div>
                <strong>{myPosts.length}</strong>
                <span>发布文章</span>
              </div>
              <div>
                <strong>{totalViews}</strong>
                <span>总阅读量</span>
              </div>
              <div>
                <strong>{techTags.length}</strong>
                <span>技术栈</span>
              </div>
            </div>

            <Divider />

            <p className="profile-details">{profile.details}</p>

            <div className="profile-section-title">
              <MailOutlined /> 联系邮箱
            </div>
            <p className="profile-text">{profile.email || '未设置邮箱'}</p>

            <div className="profile-section-title">
              <TagsOutlined /> 技术栈
            </div>
            <div className="profile-tags">
              {techTags.length ? (
                techTags.map((tag) => (
                  <Tag key={tag} className="profile-tag">
                    {tag}
                  </Tag>
                ))
              ) : (
                <span className="profile-text">暂无</span>
              )}
            </div>

            <div className="profile-section-title">
              <FireOutlined /> 兴趣爱好
            </div>
            <div className="profile-tags">
              {interestTags.length ? (
                interestTags.map((tag) => (
                  <Tag key={tag} className="profile-tag interest">
                    {tag}
                  </Tag>
                ))
              ) : (
                <span className="profile-text">暂无</span>
              )}
            </div>

            <div className="profile-links">
              {linkButton(profile.github, 'GitHub', <GithubOutlined />)}
              {linkButton(profile.personalHomepage, '个人主页', <LinkOutlined />)}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={15}>
          <Card
            className="profile-edit-card"
            title={
              <span>
                <EditOutlined /> 编辑个人资料
              </span>
            }
          >
            <Form
              form={form}
              layout="vertical"
              requiredMark={false}
              onFinish={handleSave}
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="昵称"
                    name="name"
                    rules={[
                      { required: true, message: '请输入昵称' },
                      { max: 20, message: '昵称不超过 20 个字符' },
                    ]}
                  >
                    <Input placeholder="展示在文章上的名字" maxLength={20} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="头像地址"
                    name="avatar"
                    rules={[
                      {
                        validator: (_, value) => {
                          if (!value || /^(https?:\/\/|\/)/i.test(value)) {
                            return Promise.resolve()
                          }
                          return Promise.reject(
                            new Error('请输入以 http(s):// 或 / 开头的图片地址'),
                          )
                        },
                      },
                    ]}
                  >
                    <Input placeholder="https://… 或 /avatars/admin.svg" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="一句话简介"
                    name="intro"
                    rules={[{ max: 60, message: '简介不超过 60 个字符' }]}
                  >
                    <Input placeholder="用一句话介绍自己" maxLength={60} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="联系邮箱"
                    name="email"
                    rules={[
                      {
                        validator: (_, value) => {
                          if (!value || value === '未设置邮箱') return Promise.resolve()
                          if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                            return Promise.resolve()
                          }
                          return Promise.reject(new Error('邮箱格式不正确'))
                        },
                      },
                    ]}
                  >
                    <Input placeholder="name@example.com" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="个人介绍"
                name="details"
                rules={[{ max: 300, message: '个人介绍不超过 300 个字符' }]}
              >
                <Input.TextArea
                  rows={4}
                  maxLength={300}
                  showCount
                  placeholder="介绍一下你自己吧"
                />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="技术栈（逗号分隔）"
                    name="techStack"
                    rules={[{ max: 120, message: '技术栈不超过 120 个字符' }]}
                  >
                    <Input placeholder="React, Node.js, MySQL" maxLength={120} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="兴趣爱好（逗号分隔）"
                    name="interests"
                    rules={[{ max: 120, message: '兴趣爱好不超过 120 个字符' }]}
                  >
                    <Input placeholder="写作, 摄影, 旅行" maxLength={120} />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} md={8}>
                  <Form.Item label="GitHub 地址" name="github" rules={[linkRule]}>
                    <Input placeholder="https://github.com/your-name" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label="LinkedIn 地址" name="linkedin" rules={[linkRule]}>
                    <Input placeholder="https://www.linkedin.com/…" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item
                    label="个人主页"
                    name="personalHomepage"
                    rules={[linkRule]}
                  >
                    <Input placeholder="https://example.com" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item style={{ marginBottom: 0 }}>
                <Space wrap>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                    loading={saving}
                  >
                    保存资料
                  </Button>
                  <Button
                    icon={<ReloadOutlined />}
                    onClick={() => form.setFieldsValue(profile)}
                  >
                    还原修改
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>

      <Card
        className="my-posts-card"
        title={`我的文章（${myPosts.length}）`}
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/write')}
          >
            写新文章
          </Button>
        }
      >
        {myPosts.length > 0 ? (
          myPosts.map((post) => (
            <div className="my-post-row" key={post.id}>
              <div className="my-post-main">
                <Link className="my-post-title" to={`/posts/${post.id}`}>
                  {post.title}
                </Link>
                <div className="my-post-meta">
                  {dayjs(post.date).format('YYYY-MM-DD')} · {post.category} · 阅读{' '}
                  {post.views || 0}
                </div>
              </div>
              <Space>
                <Button
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/edit/${post.id}`)}
                >
                  编辑
                </Button>
                <Popconfirm
                  title="删除这篇文章？"
                  description="删除后无法恢复，确定继续吗？"
                  okText="删除"
                  cancelText="取消"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => handleDelete(post.id)}
                >
                  <Button size="small" danger icon={<DeleteOutlined />}>
                    删除
                  </Button>
                </Popconfirm>
              </Space>
            </div>
          ))
        ) : (
          <Empty description="还没有发布文章，去写一篇吧">
            <Button type="primary" onClick={() => navigate('/write')}>
              写文章
            </Button>
          </Empty>
        )}
      </Card>
    </div>
  )
}
