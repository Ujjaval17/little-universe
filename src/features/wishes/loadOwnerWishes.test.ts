import { describe, expect, it } from 'vitest'
import { interpretOwnerWishes } from './loadOwnerWishes.ts'

const wish = {
  id: '6d8c2c4e-6b1a-4f0e-9c1d-1a2b3c4d5e6f',
  sender_name: 'Test',
  message: 'Hello there',
  status: 'pending',
  created_at: '2026-12-17T07:30:00.000Z',
}

describe('owner wish list', () => {
  it('keeps a permission failure private', () => {
    expect(interpretOwnerWishes({ code: '42501', message: 'permission denied for table wishes' }, null)).toEqual({
      status: 'private',
    })
  })

  it('reports an empty list only after a successful read', () => {
    expect(interpretOwnerWishes(null, [])).toEqual({ status: 'empty' })
  })

  it('maps stored wishes for the owner page', () => {
    expect(interpretOwnerWishes(null, [wish])).toEqual({
      status: 'ready',
      wishes: [
        {
          id: wish.id,
          senderName: 'Test',
          message: 'Hello there',
          status: 'pending',
          createdAt: wish.created_at,
        },
      ],
    })
  })

  it('treats other read failures as a load error', () => {
    expect(interpretOwnerWishes({ message: 'timeout' }, null)).toEqual({ status: 'failed' })
  })
})
