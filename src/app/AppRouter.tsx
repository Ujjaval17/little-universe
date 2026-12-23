import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { appRoutes } from './route-table.tsx'

const router = createBrowserRouter(appRoutes)

export function AppRouter() {
  return <RouterProvider router={router} />
}
