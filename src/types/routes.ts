export const routeSegments = {
  wish: 'wish',
  owner: 'her',
  gallery: 'gallery',
  story: 'story',
  wishes: 'wishes',
} as const

export const routes = {
  entry: '/',
  wish: `/${routeSegments.wish}`,
  ownerHome: `/${routeSegments.owner}`,
  gallery: `/${routeSegments.owner}/${routeSegments.gallery}`,
  story: `/${routeSegments.owner}/${routeSegments.story}`,
  wishes: `/${routeSegments.owner}/${routeSegments.wishes}`,
} as const

export type RouteName = keyof typeof routes
export type AppPath = (typeof routes)[RouteName]

export const routeAccess = {
  entry: 'public',
  wish: 'public',
  ownerHome: 'owner',
  gallery: 'owner',
  story: 'owner',
  wishes: 'owner',
} as const satisfies Record<RouteName, 'public' | 'owner'>

export type RouteAccess = (typeof routeAccess)[RouteName]

export const pageTitles = {
  entry: 'A Little Universe',
  wish: 'Wish',
  ownerHome: 'Home',
  gallery: 'Gallery',
  story: 'Story',
  wishes: 'Wishes',
  notFound: 'Page not found',
} as const satisfies Record<RouteName | 'notFound', string>
