import assert from 'node:assert/strict'
import test from 'node:test'
import { createRecord, deleteRecord, fetchComments, fetchCourses, updateRecord } from './api.js'

test('fetchCourses reads course rows from the backend API', async () => {
  const calls = []
  const fakeFetch = async (url) => {
    calls.push(url)
    return {
      ok: true,
      json: async () => ({ code: 200, data: [{ course_id: 1 }], total: 1 }),
    }
  }

  const result = await fetchCourses({ page: 2, pageSize: 5, fetcher: fakeFetch })

  assert.equal(calls[0], 'http://127.0.0.1:3001/api/courses?page=2&pageSize=5')
  assert.deepEqual(result, { data: [{ course_id: 1 }], total: 1 })
})

test('fetchComments reads comment rows from the backend API', async () => {
  const calls = []
  const fakeFetch = async (url) => {
    calls.push(url)
    return {
      ok: true,
      json: async () => ({ code: 200, data: [{ id: 1 }], total: 1 }),
    }
  }

  const result = await fetchComments({ page: 1, pageSize: 10, fetcher: fakeFetch })

  assert.equal(calls[0], 'http://127.0.0.1:3001/api/comments?page=1&pageSize=10')
  assert.deepEqual(result, { data: [{ id: 1 }], total: 1 })
})

test('createRecord posts a new row to the matching table API', async () => {
  const calls = []
  const fakeFetch = async (url, options) => {
    calls.push({ url, options })
    return {
      ok: true,
      json: async () => ({ code: 200, data: { course_id: 99 } }),
    }
  }

  const result = await createRecord('courses_clean', { course_name: '测试课程' }, { fetcher: fakeFetch })

  assert.equal(calls[0].url, 'http://127.0.0.1:3001/api/courses')
  assert.equal(calls[0].options.method, 'POST')
  assert.equal(calls[0].options.body, JSON.stringify({ course_name: '测试课程' }))
  assert.deepEqual(result, { course_id: 99 })
})

test('updateRecord puts an existing row to the matching table API', async () => {
  const calls = []
  const fakeFetch = async (url, options) => {
    calls.push({ url, options })
    return {
      ok: true,
      json: async () => ({ code: 200, data: { affectedRows: 1 } }),
    }
  }

  await updateRecord('comments_clean', 7, { likes: 12 }, { fetcher: fakeFetch })

  assert.equal(calls[0].url, 'http://127.0.0.1:3001/api/comments/7')
  assert.equal(calls[0].options.method, 'PUT')
  assert.equal(calls[0].options.body, JSON.stringify({ likes: 12 }))
})

test('deleteRecord deletes an existing row from the matching table API', async () => {
  const calls = []
  const fakeFetch = async (url, options) => {
    calls.push({ url, options })
    return {
      ok: true,
      json: async () => ({ code: 200, data: { affectedRows: 1 } }),
    }
  }

  await deleteRecord('courses_clean', 99, { fetcher: fakeFetch })

  assert.equal(calls[0].url, 'http://127.0.0.1:3001/api/courses/99')
  assert.equal(calls[0].options.method, 'DELETE')
})
