import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  App as AntApp,
  Button,
  Card,
  ConfigProvider,
  Drawer,
  Empty,
  Flex,
  Form,
  Input,
  InputNumber,
  Layout,
  Menu,
  Popconfirm,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd'
import {
  AppstoreOutlined,
  BarChartOutlined,
  CommentOutlined,
  DatabaseOutlined,
  DeleteOutlined,
  EditOutlined,
  FileTextOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  ReloadOutlined,
  SettingOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { Column, Pie } from '@ant-design/charts'
import {
  createRecord,
  deleteRecord,
  fetchComments,
  fetchCourses,
  fetchDashboardSummary,
  updateRecord,
} from './api.js'
import {
  analysisIssues,
  correlationData,
  likesByScoreData,
  longTailData,
  schoolScoreReviewData,
  timeScoreData,
  wordCloudWords,
} from './problemAnalysis.js'
import { tableSchemas } from './schema.js'
import './App.css'

const { Header, Sider, Content } = Layout
const { Title, Text, Paragraph } = Typography

const pages = [
  { key: 'analytics', icon: <BarChartOutlined />, label: '数据分析' },
  { key: 'problem_analysis', icon: <FileTextOutlined />, label: '问题分析' },
  { key: 'courses_clean', icon: <DatabaseOutlined />, label: '课程数据' },
  { key: 'comments_clean', icon: <CommentOutlined />, label: '评论数据' },
  { key: 'fields', icon: <SettingOutlined />, label: '字段配置' },
  { key: 'report', icon: <FileTextOutlined />, label: '分析结论' },
]

const tableFetchers = {
  courses_clean: fetchCourses,
  comments_clean: fetchComments,
}

function MiniScatter() {
  const maxReviews = Math.max(...schoolScoreReviewData.map((item) => item.reviews))
  return (
    <div className="mini-scatter">
      <div className="scatter-axis y-axis">评分</div>
      {schoolScoreReviewData.map((item) => (
        <span
          key={item.school}
          className="scatter-dot"
          style={{
            left: `${8 + (item.reviews / maxReviews) * 82}%`,
            bottom: `${18 + ((item.score - 4.65) / 0.25) * 62}%`,
          }}
          title={`${item.school}: ${item.score}分 / ${item.reviews}条评价`}
        />
      ))}
      <div className="trend-line" />
      <div className="scatter-axis x-axis">评价数量</div>
      <Text type="secondary" className="chart-note">点集中在 4.7-4.9，评价数变多并没有明显推高评分。</Text>
    </div>
  )
}

function WordCloudBlock() {
  return (
    <div className="word-cloud">
      {wordCloudWords.map((word) => (
        <span key={word.text} style={{ fontSize: word.weight }}>
          {word.text}
        </span>
      ))}
    </div>
  )
}

function ProblemVisual({ type }) {
  if (type === 'scatter') return <MiniScatter />
  if (type === 'correlation') return <Column data={correlationData} xField="item" yField="value" height={210} colorField="item" />
  if (type === 'wordcloud') return <WordCloudBlock />
  if (type === 'timeline') return <Column data={timeScoreData} xField="period" yField="score" height={210} colorField="period" />
  if (type === 'likes') return <Column data={likesByScoreData} xField="score" yField="likes" height={210} colorField="score" />
  return <Column data={longTailData} xField="rank" yField="reviews" height={210} colorField="rank" />
}

function ProblemAnalysisPage() {
  return (
    <div className="page-stack">
      <section className="hero-panel compact-hero">
        <div>
          <Text className="eyebrow">Research Questions</Text>
          <Title level={1}>问题分析</Title>
        </div>
      </section>

      <div className="problem-grid">
        {analysisIssues.map((issue) => (
          <Card key={issue.id} className="problem-card">
            <div className="problem-head">
              <Tag color="blue" >问题 {issue.id}</Tag>
              <Title level={4}>{issue.question}</Title>
            </div>
            <Text type="secondary">{issue.purpose}</Text>
            <div className={issue.images?.length > 1 ? 'report-image-grid' : 'report-image-wrap'}>
              {issue.images?.length ? (
                issue.images.map((image) => (
                  <img key={image} className="report-analysis-image" src={image} alt={`问题 ${issue.id} 分析图`} />
                ))
              ) : (
                <ProblemVisual type={issue.chart} />
              )}
            </div>
            <div className="problem-conclusion">
              <Text strong>结论：</Text>
              <Text>{issue.conclusion}</Text>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function AnalyticsPage({ summary, loading, onRefresh }) {
  const topSchools = summary.topSchools || []
  const scoreDistribution = (summary.scoreDistribution || []).map((item) => ({
    score: `${item.score || '未评分'}分`,
    value: Number(item.value || 0),
  }))

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <Text className="eyebrow">MOOC Data Console</Text>
          <Title level={1}>数据库概况</Title>
        </div>
        <div className="hero-actions">
          <Button type="primary" icon={<ThunderboltOutlined />} loading={loading} onClick={onRefresh}>
            刷新数据库数据
          </Button>
        </div>
      </section>

      <div className="metric-grid">
        <Card><Statistic title="全库课程数量" value={summary.totalCourses || 0} suffix="门" /></Card>
        <Card><Statistic title="全库评论数量" value={summary.totalComments || 0} suffix="条" /></Card>
        <Card><Statistic title="全库课程平均分" value={summary.avgCourseScore || 0} precision={2} suffix="分" /></Card>
        <Card><Statistic title="全库课程参与次数" value={summary.totalParticipants || 0} /></Card>
      </div>

      <div className="metric-grid">
        <Card><Statistic title="评论表平均评分" value={summary.avgCommentScore || 0} precision={2} suffix="分" /></Card>
        <Card><Statistic title="评论点赞总数" value={summary.totalLikes || 0} /></Card>
        <Card><Statistic title="平均课时范围" value={`${summary.avgMinHours || 0} - ${summary.avgMaxHours || 0}`} suffix="小时/周" /></Card>
      </div>

      <div className="chart-grid">
        <Card title="参与人数最高的学校 Top 10" className="chart-card">
          <Column data={topSchools} xField="school" yField="participants" height={320} colorField="school" axis={{ x: { labelTransform: 'rotate(45)' } }} />
        </Card>
        <Card title="评论评分分布" className="chart-card">
          <Pie data={scoreDistribution} angleField="value" colorField="score" height={320} legend={{ color: { position: 'bottom' } }} />
        </Card>
      </div>

    </div>
  )
}

function DataPage({ schema, state, onLoad }) {
  const [form] = Form.useForm()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingRow, setEditingRow] = useState(null)
  const [saving, setSaving] = useState(false)

  const renderInput = (field) => {
    if (field.type === 'number') return <InputNumber style={{ width: '100%' }} placeholder={`请输入${field.title}`} />
    if (field.type === 'textarea') return <Input.TextArea rows={4} placeholder={`请输入${field.title}`} />
    return <Input placeholder={`请输入${field.title}`} />
  }

  const openCreate = () => {
    setEditingRow(null)
    form.resetFields()
    setDrawerOpen(true)
  }

  const openEdit = (record) => {
    setEditingRow(record)
    form.setFieldsValue(record)
    setDrawerOpen(true)
  }

  const handleSave = async () => {
    const values = await form.validateFields()
    setSaving(true)
    try {
      if (editingRow) {
        await updateRecord(schema.key, editingRow[schema.primaryKey], values)
        message.success('更新成功')
      } else {
        await createRecord(schema.key, values)
        message.success('新增成功')
      }
      setDrawerOpen(false)
      setEditingRow(null)
      form.resetFields()
      onLoad(schema.key, state.page, state.pageSize)
    } catch (error) {
      message.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (record) => {
    try {
      await deleteRecord(schema.key, record[schema.primaryKey])
      message.success('删除成功')
      onLoad(schema.key, state.page, state.pageSize)
    } catch (error) {
      message.error(error.message)
    }
  }

  const columns = [
    ...schema.fields.map((field) => ({
      title: field.title,
      dataIndex: field.key,
      key: field.key,
      width: field.type === 'textarea' ? 320 : 160,
      ellipsis: true,
      render: (value) => {
        if (value === undefined || value === null || value === '') return <Text type="secondary">-</Text>
        if (field.key === schema.primaryKey) return <Tag color="blue">{String(value)}</Tag>
        if (field.key === 'course_url') {
          return <a href={String(value)} target="_blank" rel="noreferrer">查看课程</a>
        }
        return String(value)
      },
    })),
    {
      title: '操作',
      key: 'actions',
      width: 132,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="确认删除这条数据？" onConfirm={() => handleDelete(record)}>
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div className="page-stack">
      <Flex justify="space-between" align="center" gap={16} wrap="wrap">
        <div>
          <Title level={2}>{schema.title}</Title>
          <Text type="secondary">{schema.description}</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} loading={state.loading} onClick={() => onLoad(schema.key, state.page, state.pageSize)}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新增</Button>
        </Space>
      </Flex>

      <Card>
        <Table
          rowKey={schema.primaryKey}
          loading={state.loading}
          columns={columns}
          dataSource={state.rows}
          scroll={{ x: schema.fields.length * 160 + 132 }}
          pagination={{
            current: state.page,
            pageSize: state.pageSize,
            total: state.total,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          locale={{ emptyText: <Empty description={state.error || '暂无数据'} /> }}
          onChange={(pagination) => onLoad(schema.key, pagination.current, pagination.pageSize)}
        />
      </Card>

      <Drawer
        title={editingRow ? `编辑${schema.title}` : `新增${schema.title}`}
        width={560}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        extra={<Button type="primary" loading={saving} onClick={handleSave}>保存</Button>}
      >
        <Form form={form} layout="vertical">
          {schema.fields.map((field) => (
            <Form.Item
              key={field.key}
              name={field.key}
              label={`${field.title} (${field.key})`}
              rules={[{ required: field.required && !editingRow && field.key !== schema.primaryKey, message: `请填写${field.title}` }]}
            >
              {renderInput(field)}
            </Form.Item>
          ))}
        </Form>
      </Drawer>
    </div>
  )
}

function FieldsPage() {
  const rows = Object.values(tableSchemas).flatMap((schema) =>
    schema.fields.map((field) => ({
      tableName: schema.key,
      tableTitle: schema.title,
      primaryKey: schema.primaryKey,
      ...field,
    })),
  )

  return (
    <div className="page-stack">
      <div>
        <Title level={2}>字段配置</Title>
        <Text type="secondary">数据字段展示</Text>
      </div>
      <Card>
        <Table
          rowKey={(record) => `${record.tableName}.${record.key}`}
          dataSource={rows}
          pagination={{ pageSize: 10 }}
          columns={[
            { title: '表名', dataIndex: 'tableName', render: (value) => <Tag color="geekblue">{value}</Tag> },
            { title: '页面', dataIndex: 'tableTitle' },
            { title: '字段', dataIndex: 'key' },
            { title: '显示名', dataIndex: 'title' },
            { title: '数据库类型', dataIndex: 'dbType', render: (value) => <Tag>{value}</Tag> },
            { title: '前端控件', dataIndex: 'type' },
            {
              title: '主键',
              render: (_, record) => (record.key === record.primaryKey ? <Tag color="green">是</Tag> : <Text type="secondary">否</Text>),
            },
          ]}
        />
      </Card>
    </div>
  )
}

function ReportPage() {
  return (
    <div className="page-stack">
      <Title level={2}>分析结论</Title>
      <div className="insight-grid">

      </div>
    </div>
  )
}

function DashboardShell() {
  const [activePage, setActivePage] = useState('analytics')
  const [collapsed, setCollapsed] = useState(false)
  const [summary, setSummary] = useState({})
  const [globalLoading, setGlobalLoading] = useState(false)
  const [dataStore, setDataStore] = useState({
    courses_clean: { rows: [], total: 0, page: 1, pageSize: 20, loading: false, error: '' },
    comments_clean: { rows: [], total: 0, page: 1, pageSize: 20, loading: false, error: '' },
  })

  const activeTitle = useMemo(() => pages.find((item) => item.key === activePage)?.label, [activePage])

  const loadTable = useCallback(async (tableName, page = 1, pageSize = 20) => {
    const fetcher = tableFetchers[tableName]
    setDataStore((current) => ({
      ...current,
      [tableName]: { ...current[tableName], page, pageSize, loading: true, error: '' },
    }))

    try {
      const result = await fetcher({ page, pageSize })
      setDataStore((current) => ({
        ...current,
        [tableName]: { rows: result.data, total: result.total, page, pageSize, loading: false, error: '' },
      }))
    } catch (error) {
      setDataStore((current) => ({
        ...current,
        [tableName]: { ...current[tableName], loading: false, error: error.message },
      }))
      message.error(`${tableSchemas[tableName].title}读取失败：${error.message}`)
    }
  }, [])

  const loadDashboard = useCallback(async () => {
    setGlobalLoading(true)
    try {
      const result = await fetchDashboardSummary()
      setSummary(result)
      await Promise.all([loadTable('courses_clean', 1, 20), loadTable('comments_clean', 1, 20)])
    } catch (error) {
      message.error(`数据库读取失败：${error.message}`)
    } finally {
      setGlobalLoading(false)
    }
  }, [loadTable])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const renderPage = () => {
    if (tableSchemas[activePage]) return <DataPage schema={tableSchemas[activePage]} state={dataStore[activePage]} onLoad={loadTable} />
    if (activePage === 'problem_analysis') return <ProblemAnalysisPage />
    if (activePage === 'fields') return <FieldsPage />
    if (activePage === 'report') return <ReportPage />
    return <AnalyticsPage summary={summary} loading={globalLoading} onRefresh={loadDashboard} />
  }

  return (
    <Layout className="app-shell">
      <Sider width={248} collapsed={collapsed} className="app-sider" theme="light">
        <div className="brand">
          <div className="brand-mark"><AppstoreOutlined /></div>
          {!collapsed && (
            <div>
              <Text className="brand-title">MOOC 数据系统</Text>
            </div>
          )}
        </div>
        <Menu mode="inline" selectedKeys={[activePage]} items={pages} onClick={({ key }) => setActivePage(key)} className="nav-menu" />
      </Sider>
      <Layout>
        <Header className="app-header">
          <div className="header-title-area">
            <Button
              className="header-toggle"
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed((value) => !value)}
            />
            <div className="header-page-title">
              <Text type="secondary" className="header-label">当前页面</Text>
            </div>
          </div>

        </Header>
        <Content className="app-content">{renderPage()}</Content>
      </Layout>
    </Layout>
  )
}

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#2f6fed',
          borderRadius: 8,
          colorBgLayout: '#f7f9fc',
          colorText: '#1f2937',
          boxShadowSecondary: '0 12px 34px rgba(31, 41, 55, 0.08)',
        },
      }}
    >
      <AntApp>
        <DashboardShell />
      </AntApp>
    </ConfigProvider>
  )
}

export default App
