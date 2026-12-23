import { Suspense, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { LoadingState } from '@/components/feedback/LoadingState.tsx'

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<LoadingState />}>{children}</Suspense>
    </MotionConfig>
  )
}
