import { Text } from '@/components/common/Text.tsx'
import { PageFrame } from '@/components/layout/PageFrame.tsx'
import { pageTitles } from '@/types/routes.ts'

export function StoryPage() {
  return (
    <PageFrame title={pageTitles.story} headingId="story-title">
      <Text tone="muted">Nothing has been added here yet.</Text>
    </PageFrame>
  )
}
