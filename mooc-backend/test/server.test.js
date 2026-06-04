const assert = require('node:assert/strict')
const test = require('node:test')
const request = require('supertest')
const app = require('../server')

test('GET /api/test reports that the API is running', async () => {
  const response = await request(app).get('/api/test').expect(200)

  assert.deepEqual(response.body, {
    code: 200,
    message: '后端 API 正常运行',
  })
})
