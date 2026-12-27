/**
 * 写文章 / 编辑文章页面
 * ------------------------------------------------------------
 * 支持标题、摘要、分类、多标签与富文本正文；发布或保存后跳转到文章详情。
 */
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  App as AntdApp,
  Button,
  Card,
  Col,
  Form,
  Input,
  Result,
  Row,
  Select,
  Space,
} from 'antd'
import {
  ArrowLeftOutlined,
  SaveOutlined,
  SendOutlined,
} from '@ant-design/icons'
import { CATEGORIES } from '../../api/mockData'
import { useAuth } from '../../context/AuthContext'
import { useBlog } from '../../context/BlogContext'
import RichTextEditor from '../../components/RichTextEditor'
import { makeSummary, stripHtml } from '../../utils/helpers'

export default function WritePost() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { posts, createPost, updatePost } = useBlog()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { message } = AntdApp.useApp()
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)

  const editingPost = isEdit ? posts.find((item) => item.id === id) : null

  // 编辑模式：回填文章内容
  useEffect(() => {
    if (!isEdit || !editingPost) return
    form.setFieldsValue({
      title: editingPost.title,
      summary: editingPost.summary,
      category: editingPost.category,
      tags: editingPost.tags || [],
      content: editingPost.content,
    })
    // 仅在文章 id 变化时回填，避免覆盖用户正在输入的内容
  }, [isEdit, id, form])

  const tagOptions = useMemo(() => {
    const allTags = new Set()
    posts.forEach((post) => {
      ;(post.tags || []).forEach((tag) => allTags.add(tag))
    })
    return Array.from(allTags).map((tag) => ({ value: tag, label: tag }))
  }, [posts])

  // 编辑不存在的文章
  if (isEdit && !editingPost) {
    return (
      <div className="page">
        <Result
          status="404"
          title="文章不存在"
          subTitle="要编辑的文章可能已经被删除。"
          extra={
            <Button type="primary" onClick={() => navigate('/')}>
              回到首页
            </Button>
          }
        />
      </div>
    )
  }

  // 权限校验：只有作者本人或管理员可以编辑
  const canEdit =
    !isEdit ||
    editingPost.author === user?.username ||
    user?.role === 'admin'

  if (!canEdit) {
    return (
      <div className="page">
        <Result
          status="403"
          title="无权编辑"
          subTitle="只有文章作者或管理员可以编辑这篇文章。"
          extra={
            <Button type="primary" onClick={() => navigate(`/posts/${id}`)}>
              返回文章详情
            </Button>
          }
        />
      </div>
    )
  }

  const handleFinish = async (values) => {
    const content = values.content || ''
    if (!stripHtml(content)) {
      message.warning('文章正文不能为空')
      return
    }

    const payload = {
      title: values.title.trim(),
      summary: values.summary?.trim() || makeSummary(content, 120),
      category: values.category,
      tags: values.tags || [],
      content,
    }

    setSubmitting(true)
    try {
      if (isEdit) {
        await updatePost(id, payload)
        message.success('文章已更新')
        navigate(`/posts/${id}`)
      } else {
        const created = await createPost(payload, user)
        message.success('文章发布成功')
        navigate(`/posts/${created.id}`)
      }
    } catch (error) {
      message.error(error.message || '保存失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page write-page">
      <Card className="write-card">
        <div className="write-head">
          <div>
            <h1 className="page-title">{isEdit ? '编辑文章' : '写文章'}</h1>
            <p className="page-subtitle">
              {isEdit
                ? '修改完成后点击“保存修改”，文章会立即更新。'
                : '支持富文本格式，发布后的文章会自动保存到浏览器本地。'}
            </p>
          </div>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
            返回
          </Button>
        </div>

        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={handleFinish}
          initialValues={{ tags: [] }}
        >
          <Form.Item
            label="文章标题"
            name="title"
            rules={[
              { required: true, message: '请输入文章标题' },
              { min: 2, max: 80, message: '标题长度为 2-80 个字符' },
            ]}
          >
            <Input
              size="large"
              placeholder="起一个有吸引力的标题…"
              maxLength={80}
              showCount
            />
          </Form.Item>

          <Form.Item
            label="文章摘要"
            name="summary"
            tooltip="留空时会自动截取正文前 120 字作为摘要"
            rules={[{ max: 200, message: '摘要不超过 200 个字符' }]}
          >
            <Input.TextArea
              rows={3}
              maxLength={200}
              showCount
              placeholder="用一两句话概括文章内容（选填，留空将自动生成）"
            />
          </Form.Item>

          <Row gutter={20}>
            <Col xs={24} md={10}>
              <Form.Item
                label="文章分类"
                name="category"
                rules={[{ required: true, message: '请选择文章分类' }]}
              >
                <Select
                  size="large"
                  placeholder="请选择分类"
                  options={CATEGORIES.map((item) => ({
                    value: item.key,
                    label: `${item.emoji} ${item.key}`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={14}>
              <Form.Item
                label="文章标签"
                name="tags"
                tooltip="选择已有标签，或直接输入新标签后按回车创建"
              >
                <Select
                  size="large"
                  mode="tags"
                  placeholder="输入或选择标签，回车确认"
                  options={tagOptions}
                  tokenSeparators={[',', '，']}
                  maxTagCount="responsive"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="文章正文"
            name="content"
            rules={[
              {
                validator: (_, value) => {
                  if (value && stripHtml(value).length > 0) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('请输入文章正文'))
                },
              },
            ]}
          >
            <RichTextEditor />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Space wrap>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={submitting}
                icon={isEdit ? <SaveOutlined /> : <SendOutlined />}
              >
                {isEdit ? '保存修改' : '发布文章'}
              </Button>
              <Button size="large" onClick={() => navigate(-1)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
