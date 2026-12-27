/**
 * 文章归档页
 * ------------------------------------------------------------
 * 1. 使用统计数据卡片展示文章总数、分类数、标签数与总阅读量
 * 2. 使用 Recharts 展示每月发布量与分类占比
 * 3. 使用 Collapse + Timeline 按“年 / 月”归档文章
 */
import { useMemo } from 'react'
import {
  Card,
  Col,
  Collapse,
  Empty,
  Row,
  Statistic,
  Timeline,
} from 'antd'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  EyeOutlined,
  FieldTimeOutlined,
  FileTextOutlined,
  FolderOutlined,
  TagsOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { getCategoryMeta } from '../../api/mockData'
import { useBlog } from '../../context/BlogContext'
import { useTheme } from '../../context/ThemeContext'
import ArchiveItem from '../../components/ArchiveItem'
import { stripHtml } from '../../utils/helpers'

export default function Archive() {
  const { posts } = useBlog()
  const { isDark } = useTheme()

  const stats = useMemo(() => {
    const totalWords = posts.reduce(
      (sum, post) => sum + stripHtml(post.content).length,
      0,
    )
    const totalViews = posts.reduce((sum, post) => sum + (post.views || 0), 0)
    const categorySet = new Set(posts.map((post) => post.category).filter(Boolean))
    const tagSet = new Set(posts.flatMap((post) => post.tags || []))
    return {
      total: posts.length,
      totalWords,
      totalViews,
      categories: categorySet.size,
      tags: tagSet.size,
    }
  }, [posts])

  // 每月文章发布量（从最早一篇到最近一篇，缺失月份补 0）
  const monthlyData = useMemo(() => {
    if (posts.length === 0) return []
    const sorted = [...posts].sort(
      (a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf(),
    )
    const first = dayjs(sorted[0].date).startOf('month')
    const last = dayjs(sorted[sorted.length - 1].date).startOf('month')

    const counter = new Map()
    posts.forEach((post) => {
      const key = dayjs(post.date).format('YYYY-MM')
      counter.set(key, (counter.get(key) || 0) + 1)
    })

    const result = []
    let cursor = first
    while (cursor.isBefore(last) || cursor.isSame(last)) {
      const key = cursor.format('YYYY-MM')
      result.push({
        month: key,
        label: cursor.format('YY-MM'),
        count: counter.get(key) || 0,
      })
      cursor = cursor.add(1, 'month')
    }
    return result
  }, [posts])

  // 分类占比
  const categoryData = useMemo(() => {
    const counter = new Map()
    posts.forEach((post) => {
      counter.set(post.category, (counter.get(post.category) || 0) + 1)
    })
    return Array.from(counter, ([name, value]) => ({
      name,
      value,
      fill: getCategoryMeta(name).chartColor || '#6366f1',
    }))
  }, [posts])

  // 按年 / 月分组
  const grouped = useMemo(() => {
    const yearMap = new Map()
    const sorted = [...posts].sort(
      (a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf(),
    )
    sorted.forEach((post) => {
      const date = dayjs(post.date)
      const year = date.format('YYYY')
      const month = date.format('MM')
      if (!yearMap.has(year)) yearMap.set(year, new Map())
      const monthMap = yearMap.get(year)
      if (!monthMap.has(month)) monthMap.set(month, [])
      monthMap.get(month).push(post)
    })
    return Array.from(yearMap.entries()).map(([year, monthMap]) => ({
      year,
      total: Array.from(monthMap.values()).reduce((sum, list) => sum + list.length, 0),
      months: Array.from(monthMap.entries()).map(([month, items]) => ({
        month,
        items,
      })),
    }))
  }, [posts])

  const axisColor = isDark ? '#94a3b8' : '#64748b'
  const gridColor = isDark ? '#263041' : '#e8ecf3'
  const tooltipStyle = {
    background: isDark ? '#1b2430' : '#ffffff',
    border: `1px solid ${isDark ? '#2e3a4d' : '#e6e8ee'}`,
    borderRadius: 10,
    color: isDark ? '#e5e7eb' : '#1f2328',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
  }

  const collapseItems = grouped.map(({ year, total, months }) => ({
    key: year,
    label: (
      <div className="archive-year-label">
        <span>{year} 年</span>
        <span className="archive-year-count">{total} 篇文章</span>
      </div>
    ),
    children: months.map(({ month, items }) => (
      <div className="archive-month" key={`${year}-${month}`}>
        <div className="archive-month-title">
          {Number(month)} 月
          <span>{items.length} 篇</span>
        </div>
        <Timeline
          items={items.map((post) => ({
            color: getCategoryMeta(post.category).chartColor,
            children: <ArchiveItem post={post} />,
          }))}
        />
      </div>
    )),
  }))

  return (
    <div className="page archive-page">
      <div className="page-head">
        <div>
          <h1 className="page-title">文章归档</h1>
          <p className="page-subtitle">
            按年、月回顾每一篇文章，并用图表看看你的创作节奏。
          </p>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="文章总数"
              value={stats.total}
              suffix="篇"
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="分类数量"
              value={stats.categories}
              suffix="个"
              prefix={<FolderOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="标签数量"
              value={stats.tags}
              suffix="个"
              prefix={<TagsOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="总阅读量"
              value={stats.totalViews}
              prefix={<EyeOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {posts.length === 0 ? (
        <div className="empty-wrap">
          <Empty description="还没有文章，写一篇来记录你的第一篇博客吧" />
        </div>
      ) : (
        <>
          <Row gutter={[16, 16]} className="chart-row">
            <Col xs={24} xl={15}>
              <Card
                className="chart-card"
                title={
                  <span>
                    <FieldTimeOutlined /> 每月文章发布量
                  </span>
                }
                extra={<span className="chart-extra">共 {stats.totalWords} 字</span>}
              >
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={monthlyData}
                      margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: axisColor, fontSize: 12 }}
                        axisLine={{ stroke: gridColor }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: axisColor, fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(47,111,237,0.06)' }}
                        contentStyle={tooltipStyle}
                        labelStyle={{ color: axisColor }}
                        formatter={(value) => [`${value} 篇`, '发布数量']}
                        labelFormatter={(label) => `${label} 月`}
                      />
                      <Bar
                        dataKey="count"
                        name="发布数量"
                        fill="url(#barGradient)"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={38}
                      />
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#3b82f6" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </Col>

            <Col xs={24} xl={9}>
              <Card
                className="chart-card"
                title={
                  <span>
                    <FolderOutlined /> 分类占比
                  </span>
                }
              >
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="44%"
                        innerRadius={58}
                        outerRadius={92}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {categoryData.map((item) => (
                          <Cell key={item.name} fill={item.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value, name) => [`${value} 篇`, name]}
                      />
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        formatter={(value) => (
                          <span style={{ color: axisColor, fontSize: 12 }}>{value}</span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </Col>
          </Row>

          <Card
            className="archive-card"
            title={
              <span>
                <FieldTimeOutlined /> 年 / 月归档
              </span>
            }
            extra={<span className="chart-extra">共 {stats.total} 篇</span>}
          >
            <Collapse
              ghost
              defaultActiveKey={grouped.length ? [grouped[0].year] : []}
              items={collapseItems}
            />
          </Card>
        </>
      )}
    </div>
  )
}
