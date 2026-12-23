import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/common/Button.tsx'
import { Text } from '@/components/common/Text.tsx'
import { LoadingState } from '@/components/feedback/LoadingState.tsx'
import { PageFrame } from '@/components/layout/PageFrame.tsx'
import { IntroSky } from '@/features/intro/components/IntroSky.tsx'
import { loadOwnerWishes, type OwnerWishList } from '@/features/wishes/loadOwnerWishes.ts'
import { EmptyLetter, WishReader } from '@/features/wishes/reading/WishReader.tsx'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { pageTitles } from '@/types/routes.ts'
import styles from './WishesPage.module.scss'

type WishesPageProps = {
  load?: () => Promise<OwnerWishList>
  reducedMotion?: boolean
}

export function WishesPage({ load = loadOwnerWishes, reducedMotion }: WishesPageProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const reduced = reducedMotion ?? prefersReducedMotion
  const [wishes, setWishes] = useState<OwnerWishList | { status: 'loading' }>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    void load().then((result) => {
      if (active) {
        setWishes(result)
      }
    })

    return () => {
      active = false
    }
  }, [attempt, load])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const glow = glowRef.current
      if (!glow || window.innerWidth === 0 || window.innerHeight === 0) {
        return
      }
      glow.style.setProperty('--glow-x', `${(event.clientX / window.innerWidth) * 100}%`)
      glow.style.setProperty('--glow-y', `${(event.clientY / window.innerHeight) * 100}%`)
    }
    const onLeave = () => {
      const glow = glowRef.current
      if (!glow) {
        return
      }
      glow.style.setProperty('--glow-x', '62%')
      glow.style.setProperty('--glow-y', '34%')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  const quietTitle = wishes.status === 'loading' || wishes.status === 'ready' || wishes.status === 'empty'

  return (
    <div className={styles.scene}>
      <div className={styles.backdrop} aria-hidden="true">
        <IntroSky reducedMotion={reduced} />
        <div ref={glowRef} className={styles.glow} />
      </div>
      <div className={styles.content}>
        <PageFrame title={pageTitles.wishes} headingId="wishes-title" quietTitle={quietTitle}>
          <WishesBody
            wishes={wishes}
            reducedMotion={reduced}
            onRetry={() => {
              setWishes({ status: 'loading' })
              setAttempt((current) => current + 1)
            }}
          />
        </PageFrame>
      </div>
    </div>
  )
}

function WishesBody({
  wishes,
  reducedMotion,
  onRetry,
}: {
  wishes: OwnerWishList | { status: 'loading' }
  reducedMotion?: boolean
  onRetry: () => void
}) {
  if (wishes.status === 'loading') {
    return <LoadingState />
  }

  if (wishes.status === 'ready') {
    return <WishReader wishes={wishes.wishes} reducedMotion={reducedMotion} />
  }

  if (wishes.status === 'empty') {
    return <EmptyLetter />
  }

  return (
    <>
      <Text tone="muted" className={styles.statusText}>
        {messageFor(wishes.status)}
      </Text>
      {wishes.status === 'failed' ? (
        <Button variant="quiet" className={styles.retry} onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </>
  )
}

function messageFor(status: 'unavailable' | 'private' | 'failed'): string {
  if (status === 'unavailable') {
    return 'Wishes cannot be shown until this space is connected.'
  }
  if (status === 'private') {
    return 'Wishes stay hidden until this sign-in is allowed to read them.'
  }
  return 'Wishes could not be loaded. Please try again.'
}
