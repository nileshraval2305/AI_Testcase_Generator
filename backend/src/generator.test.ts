import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildPrompt } from './prompt'
import { GenerateRequestSchema, GenerateResponseSchema } from './schemas'

const story = {
  storyTitle: 'Consultant Dashboard View Request',
  description: 'As a user, I want to consultant dashboard view request so that the related functionality works as expected.',
  acceptanceCriteria: 'Given a user with valid access, when they open the dashboard, then relevant data and visualizations should be displayed correctly without delay.'
}

test('builds a prompt containing the SCRUM-14 story details', () => {
  const prompt = buildPrompt({ ...story, additionalInfo: 'Type: Story' })

  assert.ok(prompt.includes(`Story Title: ${story.storyTitle}`))
  assert.ok(prompt.includes(`Acceptance Criteria:\n${story.acceptanceCriteria}`))
  assert.ok(prompt.includes(`Description:\n${story.description}`))
  assert.ok(prompt.includes('Additional Information:\nType: Story'))
})

test('omits optional prompt sections when they are not supplied', () => {
  const prompt = buildPrompt({
    storyTitle: story.storyTitle,
    acceptanceCriteria: story.acceptanceCriteria
  })

  assert.ok(!prompt.includes('\nDescription:'))
  assert.ok(!prompt.includes('\nAdditional Information:'))
})

test('accepts SCRUM-14 as a generation request and rejects missing required fields', () => {
  assert.equal(GenerateRequestSchema.safeParse(story).success, true)
  assert.equal(GenerateRequestSchema.safeParse({ ...story, storyTitle: '' }).success, false)
  assert.equal(GenerateRequestSchema.safeParse({ ...story, acceptanceCriteria: '' }).success, false)
})

test('accepts a valid generated test case response', () => {
  const response = {
    cases: [{
      id: 'TC-001',
      title: 'Display the consultant dashboard',
      steps: ['Open the dashboard as an authorized user'],
      expectedResult: 'Relevant dashboard data and visualizations are displayed',
      category: 'Positive'
    }],
    promptTokens: 100,
    completionTokens: 50
  }

  assert.equal(GenerateResponseSchema.safeParse(response).success, true)
})

test('rejects generated responses with malformed test cases or missing usage', () => {
  const invalidCase = {
    cases: [{ id: 'TC-001', title: 'Dashboard', steps: 'Open dashboard', expectedResult: 'Displayed', category: 'Positive' }],
    promptTokens: 100,
    completionTokens: 50
  }

  assert.equal(GenerateResponseSchema.safeParse(invalidCase).success, false)
  assert.equal(GenerateResponseSchema.safeParse({ cases: [] }).success, false)
})
