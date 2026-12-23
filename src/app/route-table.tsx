import type { RouteObject } from 'react-router-dom'
import { LoadingState } from '@/components/feedback/LoadingState.tsx'
import { AppShell } from '@/components/layout/AppShell.tsx'
import { EntryPage } from '@/pages/EntryPage.tsx'
import { NotFoundPage } from '@/pages/NotFoundPage.tsx'
import { GalleryPage } from '@/pages/owner/GalleryPage.tsx'
import { OwnerHomePage } from '@/pages/owner/OwnerHomePage.tsx'
import { StoryPage } from '@/pages/owner/StoryPage.tsx'
import { WishesPage } from '@/pages/owner/WishesPage.tsx'
import { RouteErrorPage } from '@/pages/RouteErrorPage.tsx'
import { WishPage } from '@/pages/WishPage.tsx'
import { routeSegments } from '@/types/routes.ts'
import { PageTransition } from '@/components/motion/PageTransition.tsx'
import { OwnerAccessGate } from '@/features/access/OwnerAccessGate.tsx'
import { GalleryLabRoute } from './GalleryLabRoute.tsx'
import { OwnerSection } from './OwnerSection.tsx'
import { RootLayout } from './RootLayout.tsx'

export const appRoutes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <LoadingState />,
    children: [
      {
        path: '/',
        element: <AppShell />,
        errorElement: <RouteErrorPage />,
        hydrateFallbackElement: <LoadingState />,
        children: [
          {
            element: <PageTransition />,
            children: [
              { index: true, element: <EntryPage /> },
              { path: routeSegments.wish, element: <WishPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
          {
            path: routeSegments.owner,
            element: <OwnerSection />,
            children: [
              { index: true, element: <OwnerHomePage /> },
              { path: routeSegments.gallery, element: <GalleryPage /> },
              { path: routeSegments.story, element: <StoryPage /> },
              { path: routeSegments.wishes, element: <WishesPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
      {
        path: '/gallery-lab',
        element: (
          <OwnerAccessGate>
            <GalleryLabRoute />
          </OwnerAccessGate>
        ),
        errorElement: <RouteErrorPage />,
        hydrateFallbackElement: <LoadingState />,
      },
    ],
  },
]
