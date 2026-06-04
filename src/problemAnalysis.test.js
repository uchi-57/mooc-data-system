import assert from 'node:assert/strict'
import test from 'node:test'
import { analysisIssues } from './problemAnalysis.js'

test('lists the six analysis questions from the document', () => {
  assert.equal(analysisIssues.length, 6)
  assert.ok(analysisIssues.every((issue) => issue.question && issue.conclusion))
})
