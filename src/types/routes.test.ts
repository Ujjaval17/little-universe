import { describe, expect, it } from 'vitest'
import { pageTitles, routeAccess, routes } from './routes.ts'

describe('route map', () => {
  it('matches the documented information architecture', () => {
    expect(routes).toEqual({
      entry: '/',
      wish: '/wish',
      ownerHome: '/her',
      gallery: '/her/gallery',
      story: '/her/story',
      wishes: '/her/wishes',
    })
  })

  it('records owner access separately from public routes', () => {
    expect(routeAccess.entry).toBe('public')
    expect(routeAccess.wish).toBe('public')
    expect(routeAccess.ownerHome).toBe('owner')
    expect(routeAccess.gallery).toBe('owner')
    expect(routeAccess.story).toBe('owner')
    expect(routeAccess.wishes).toBe('owner')
  })

  it('keeps the product name as the entry title', () => {
    expect(pageTitles.entry).toBe('A Little Universe')
  })
})
