import assert from 'node:assert/strict'
import test from 'node:test'
import { tableSchemas } from './schema.js'

test('defines database-backed course and comment table fields', () => {
  assert.equal(tableSchemas.courses_clean.primaryKey, 'course_id')
  assert.equal(tableSchemas.comments_clean.primaryKey, 'id')
  assert.equal(tableSchemas.courses_clean.fields.length, 18)
  assert.equal(tableSchemas.comments_clean.fields.length, 7)
})

test('keeps all database field keys unique inside each table', () => {
  for (const schema of Object.values(tableSchemas)) {
    const keys = schema.fields.map((field) => field.key)
    assert.deepEqual([...new Set(keys)], keys)
  }
})
