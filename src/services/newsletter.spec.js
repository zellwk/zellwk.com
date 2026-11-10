import { describe, expect, it } from 'vitest'
import { buildLeadEventId } from './newsletter.js'
import { lists } from './sendy.js'

describe('buildLeadEventId', () => {
  const email = 'reader@example.com'

  it('gives a reload the same id, so Meta counts it once', () => {
    const first = buildLeadEventId({ email, listId: lists.main })
    const reload = buildLeadEventId({ email, listId: lists.main })
    expect(reload).toBe(first)
  })

  it('gives each list its own id', () => {
    const main = buildLeadEventId({ email, listId: lists.main })
    const course = buildLeadEventId({ email, listId: lists.practicalAstro })
    expect(course).not.toBe(main)
  })

  it('gives each subscriber their own id', () => {
    const reader = buildLeadEventId({ email, listId: lists.main })
    const other = buildLeadEventId({
      email: 'other@example.com',
      listId: lists.main,
    })
    expect(other).not.toBe(reader)
  })
})
