import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const order = vi.fn<() => Promise<{ data: unknown; error: null }>>(async () => ({ data: [], error: null }))
  const select = vi.fn(() => ({ order }))
  const from = vi.fn(() => ({ select }))
  const getSession = vi.fn(
    () => Promise.resolve({ data: { session: { user: { app_metadata: { role: 'owner' } } } }, error: null }),
  )
  return { order, select, from, getSession }
})

vi.mock('@/lib/supabase/client.ts', () => ({
  isSupabaseConfigured: () => true,
  getSupabaseClient: () => ({
    auth: { getSession: mocks.getSession },
    from: mocks.from,
  }),
}))

const { order, from, getSession } = mocks

const oldest = {
  id: 'old',
  sender_name: 'Older',
  message: 'first',
  status: 'approved',
  created_at: '2026-12-01T00:00:00.000Z',
}
const latest = {
  id: 'new',
  sender_name: 'Newer',
  message: 'last',
  status: 'pending',
  created_at: '2026-12-20T00:00:00.000Z',
}

const wish = {
  id: '6d8c2c4e-6b1a-4f0e-9c1d-1a2b3c4d5e6f',
  sender_name: 'Test',
  message: 'Hello there',
  status: 'pending',
  created_at: '2026-12-17T07:30:00.000Z',
}

const ownerSession = {
  data: { session: { user: { app_metadata: { role: 'owner' } } } },
  error: null,
}

const loadModule = () => import('./loadOwnerWishes.ts')

describe('owner wish list', () => {
  beforeEach(() => {
    order.mockResolvedValue({ data: [oldest, latest], error: null })
    getSession.mockResolvedValue(ownerSession)
  })

  it('keeps a permission failure private', async () => {
    const { interpretOwnerWishes } = await loadModule()
    expect(interpretOwnerWishes({ code: '42501', message: 'permission denied for table wishes' }, null)).toEqual({
      status: 'private',
    })
  })

  it('reports an empty list only after a successful read', async () => {
    const { interpretOwnerWishes } = await loadModule()
    expect(interpretOwnerWishes(null, [])).toEqual({ status: 'empty' })
  })

  it('maps stored wishes for the owner page', async () => {
    const { interpretOwnerWishes } = await loadModule()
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

  it('treats other read failures as a load error', async () => {
    const { interpretOwnerWishes } = await loadModule()
    expect(interpretOwnerWishes({ message: 'timeout' }, null)).toEqual({ status: 'failed' })
  })

  it('loads wishes oldest first so the latest lands last', async () => {
    const { loadOwnerWishes } = await loadModule()
    await expect(loadOwnerWishes()).resolves.toEqual({
      status: 'ready',
      wishes: [
        { id: 'old', senderName: 'Older', message: 'first', status: 'approved', createdAt: oldest.created_at },
        { id: 'new', senderName: 'Newer', message: 'last', status: 'pending', createdAt: latest.created_at },
      ],
    })
    expect(order).toHaveBeenCalledWith('created_at', { ascending: true })
    expect(from).toHaveBeenCalledWith('wishes')
  })
})