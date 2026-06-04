const express = require('express')
const cors = require('cors')
require('dotenv').config()

const pool = require('./db')

const app = express()

app.use(cors())
app.use(express.json())

const tableConfigs = {
  courses: {
    tableName: 'courses_clean',
    primaryKey: 'course_id',
    fields: [
      'course_id',
      'course_name',
      'course_img',
      'course_school',
      'course_teacher',
      'course_participants',
      'course_url',
      'school_sn',
      'start_time',
      'hours_info',
      'team_intro',
      'total_score',
      'review_count',
      'start_date',
      'end_date',
      'hours_min',
      'hours_max',
      'hours_clean',
    ],
  },
  comments: {
    tableName: 'comments_clean',
    primaryKey: 'id',
    fields: ['id', 'course_id', 'reviewer_id', 'given_score', 'comment_text', 'post_time', 'likes'],
  },
}

function parsePagination(query) {
  const page = Math.max(Number(query.page) || 1, 1)
  const pageSize = Math.min(Math.max(Number(query.pageSize) || 20, 1), 100)
  return {
    page,
    pageSize,
    offset: (page - 1) * pageSize,
  }
}

function pickAllowedFields(values, config, { includePrimaryKey }) {
  return config.fields
    .filter((field) => includePrimaryKey || field !== config.primaryKey)
    .filter((field) => Object.prototype.hasOwnProperty.call(values, field))
    .reduce((picked, field) => {
      picked[field] = values[field] === '' ? null : values[field]
      return picked
    }, {})
}

async function createRow(config, values) {
  const picked = pickAllowedFields(values, config, { includePrimaryKey: true })
  if (picked[config.primaryKey] === undefined || picked[config.primaryKey] === null || picked[config.primaryKey] === '') {
    const [maxRows] = await pool.query(`SELECT COALESCE(MAX(${config.primaryKey}), 0) + 1 AS nextId FROM ${config.tableName}`)
    picked[config.primaryKey] = maxRows[0].nextId
  }
  const fields = Object.keys(picked)

  if (fields.length === 0) {
    throw new Error('没有可写入的字段')
  }

  const placeholders = fields.map(() => '?').join(', ')
  const sql = `INSERT INTO ${config.tableName} (${fields.join(', ')}) VALUES (${placeholders})`
  const [result] = await pool.query(sql, fields.map((field) => picked[field]))
  return {
    id: picked[config.primaryKey],
    affectedRows: result.affectedRows,
  }
}

async function updateRow(config, id, values) {
  const picked = pickAllowedFields(values, config, { includePrimaryKey: false })
  const fields = Object.keys(picked)

  if (fields.length === 0) {
    throw new Error('没有可更新的字段')
  }

  const assignments = fields.map((field) => `${field} = ?`).join(', ')
  const sql = `UPDATE ${config.tableName} SET ${assignments} WHERE ${config.primaryKey} = ?`
  const [result] = await pool.query(sql, [...fields.map((field) => picked[field]), id])
  return {
    affectedRows: result.affectedRows,
  }
}

async function deleteRow(config, id) {
  const [result] = await pool.query(`DELETE FROM ${config.tableName} WHERE ${config.primaryKey} = ?`, [id])
  return {
    affectedRows: result.affectedRows,
  }
}

async function queryList(tableName, query) {
  const { page, pageSize, offset } = parsePagination(query)
  const [rows] = await pool.query(`SELECT * FROM ${tableName} LIMIT ? OFFSET ?`, [pageSize, offset])
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM ${tableName}`)

  return {
    page,
    pageSize,
    rows,
    total: countRows[0].total,
  }
}

app.get('/api/test', (req, res) => {
  res.json({
    code: 200,
    message: '后端 API 正常运行',
  })
})

app.get('/api/courses', async (req, res) => {
  try {
    const result = await queryList('courses_clean', req.query)
    res.json({
      code: 200,
      message: 'success',
      data: result.rows,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取课程列表失败',
      error: error.message,
    })
  }
})

app.post('/api/courses', async (req, res) => {
  try {
    const result = await createRow(tableConfigs.courses, req.body)
    res.json({ code: 200, message: 'success', data: result })
  } catch (error) {
    res.status(500).json({ code: 500, message: '新增课程失败', error: error.message })
  }
})

app.put('/api/courses/:id', async (req, res) => {
  try {
    const result = await updateRow(tableConfigs.courses, req.params.id, req.body)
    res.json({ code: 200, message: 'success', data: result })
  } catch (error) {
    res.status(500).json({ code: 500, message: '更新课程失败', error: error.message })
  }
})

app.delete('/api/courses/:id', async (req, res) => {
  try {
    const result = await deleteRow(tableConfigs.courses, req.params.id)
    res.json({ code: 200, message: 'success', data: result })
  } catch (error) {
    res.status(500).json({ code: 500, message: '删除课程失败', error: error.message })
  }
})

app.get('/api/courses/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM courses_clean WHERE course_id = ?', [req.params.id])

    if (rows.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '课程不存在',
      })
    }

    res.json({
      code: 200,
      message: 'success',
      data: rows[0],
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取课程详情失败',
      error: error.message,
    })
  }
})

app.get('/api/comments', async (req, res) => {
  try {
    const result = await queryList('comments_clean', req.query)
    res.json({
      code: 200,
      message: 'success',
      data: result.rows,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取评论列表失败',
      error: error.message,
    })
  }
})

app.post('/api/comments', async (req, res) => {
  try {
    const result = await createRow(tableConfigs.comments, req.body)
    res.json({ code: 200, message: 'success', data: result })
  } catch (error) {
    res.status(500).json({ code: 500, message: '新增评论失败', error: error.message })
  }
})

app.put('/api/comments/:id', async (req, res) => {
  try {
    const result = await updateRow(tableConfigs.comments, req.params.id, req.body)
    res.json({ code: 200, message: 'success', data: result })
  } catch (error) {
    res.status(500).json({ code: 500, message: '更新评论失败', error: error.message })
  }
})

app.delete('/api/comments/:id', async (req, res) => {
  try {
    const result = await deleteRow(tableConfigs.comments, req.params.id)
    res.json({ code: 200, message: 'success', data: result })
  } catch (error) {
    res.status(500).json({ code: 500, message: '删除评论失败', error: error.message })
  }
})

app.get('/api/courses/:id/comments', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM comments_clean WHERE course_id = ?', [req.params.id])
    res.json({
      code: 200,
      message: 'success',
      data: rows,
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取课程评论失败',
      error: error.message,
    })
  }
})

app.get('/api/dashboard/summary', async (req, res) => {
  try {
    const [courseSummary] = await pool.query(`
      SELECT
        COUNT(*) AS totalCourses,
        COALESCE(ROUND(AVG(total_score), 2), 0) AS avgCourseScore,
        COALESCE(SUM(course_participants), 0) AS totalParticipants,
        COALESCE(SUM(review_count), 0) AS totalCourseReviews,
        COALESCE(ROUND(AVG(hours_min), 2), 0) AS avgMinHours,
        COALESCE(ROUND(AVG(hours_max), 2), 0) AS avgMaxHours
      FROM courses_clean
    `)

    const [commentSummary] = await pool.query(`
      SELECT
        COUNT(*) AS totalComments,
        COALESCE(ROUND(AVG(given_score), 2), 0) AS avgCommentScore,
        COALESCE(SUM(likes), 0) AS totalLikes
      FROM comments_clean
    `)

    const [topSchools] = await pool.query(`
      SELECT
        COALESCE(course_school, '未知学校') AS school,
        COUNT(*) AS courseCount,
        COALESCE(SUM(course_participants), 0) AS participants,
        COALESCE(ROUND(AVG(total_score), 2), 0) AS avgScore
      FROM courses_clean
      GROUP BY course_school
      ORDER BY participants DESC
      LIMIT 10
    `)

    const [scoreDistribution] = await pool.query(`
      SELECT
        COALESCE(given_score, 0) AS score,
        COUNT(*) AS value
      FROM comments_clean
      GROUP BY given_score
      ORDER BY given_score DESC
    `)

    res.json({
      code: 200,
      message: 'success',
      data: {
        ...courseSummary[0],
        ...commentSummary[0],
        topSchools,
        scoreDistribution,
      },
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取统计数据失败',
      error: error.message,
    })
  }
})

if (require.main === module) {
  const PORT = process.env.PORT || 3001
  app.listen(PORT, () => {
    console.log(`后端 API 已启动：http://127.0.0.1:${PORT}`)
  })
}

module.exports = app
