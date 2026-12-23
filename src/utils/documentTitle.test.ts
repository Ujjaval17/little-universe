import { describe, expect, it } from 'vitest'
import { pageTitles } from '../types/routes.ts'
import { formatDocumentTitle } from './documentTitle.ts'

describe('formatDocumentTitle', () => {
  it('uses the product name alone on the entry page', () => {
    expect(formatDocumentTitle(pageTitles.entry)).toBe('A Little Universe')
  })

  it('prefixes other pages with the product name', () => {
    expect(formatDocumentTitle(pageTitles.gallery)).toBe('Gallery · A Little Universe')
  })
})
