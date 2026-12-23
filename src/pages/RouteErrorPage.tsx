import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { ErrorState } from '@/components/feedback/ErrorState.tsx'

export function RouteErrorPage() {
  const error = useRouteError()

  if (!isRouteErrorResponse(error)) {
    console.error(error)
  }

  return (
    <ErrorState
      message="This page could not be loaded."
      onRetry={() => {
        window.location.reload()
      }}
    />
  )
}
