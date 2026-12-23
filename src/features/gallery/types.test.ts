import { describe, expect, it } from 'vitest'
import { galleryStages } from './types.ts'

describe('gallery stages', () => {
  it('keeps the globe, burst, carousel and photo sequence explicit', () => {
    expect(galleryStages).toEqual(['globe', 'bursting', 'carousel', 'photo-view'])
  })
})
