import { PageFrame } from '@/components/layout/PageFrame.tsx'
import { pageTitles } from '@/types/routes.ts'

export function NotFoundPage() {
  return <PageFrame title={pageTitles.notFound} headingId="not-found-title" />
}
