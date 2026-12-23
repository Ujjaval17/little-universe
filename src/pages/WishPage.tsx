import { PageFrame } from '@/components/layout/PageFrame.tsx'
import { WishForm } from '@/features/wishes/components/WishForm.tsx'
import { pageTitles } from '@/types/routes.ts'

export function WishPage() {
  return (
    <PageFrame title={pageTitles.wish} headingId="wish-title">
      <WishForm />
    </PageFrame>
  )
}
