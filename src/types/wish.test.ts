import { describe, expect, it } from 'vitest'
import { wishStatuses as featureWishStatuses } from '../features/wishes/types.ts'
import { wishStatuses } from './wish.ts'

describe('wish statuses', () => {
  it('matches the documented moderation states', () => {
    expect(wishStatuses).toEqual(['pending', 'approved', 'rejected'])
    expect(featureWishStatuses).toEqual(wishStatuses)
  })
})
