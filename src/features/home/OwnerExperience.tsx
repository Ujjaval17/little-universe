import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/common/Button.tsx'
import { Dialog, DialogActions } from '@/components/common/Dialog.tsx'
import { Text } from '@/components/common/Text.tsx'
import { OwnerNav } from '@/components/navigation/OwnerNav.tsx'
import { PageTransition } from '@/components/motion/PageTransition.tsx'
import { useOwnerAccess } from '@/features/access/ownerAccessContext.ts'
import { accessCopy } from '@/features/access/ownerAccess.ts'
import { OwnerIntro } from '@/features/intro/components/OwnerIntro.tsx'
import { hasSeenIntro, markIntroSeen } from '@/features/intro/introState.ts'
import { useMusic } from '@/features/music/useMusic.ts'
import { routes } from '@/types/routes.ts'

export function OwnerExperience() {
  const { signOut } = useOwnerAccess()
  const { pause } = useMusic()
  const { pathname } = useLocation()
  const onMap = pathname === routes.ownerHome
  const onSky = pathname === routes.wishes
  const immersive = pathname === routes.gallery
  const [introOpen, setIntroOpen] = useState(() => !hasSeenIntro())
  const [confirmingEnd, setConfirmingEnd] = useState(false)

  const completeIntro = () => {
    markIntroSeen()
    setIntroOpen(false)
  }

  if (introOpen) {
    return <OwnerIntro onComplete={completeIntro} />
  }

  return (
    <>
      <OwnerNav
        onMap={onMap}
        onSky={onSky}
        immersive={immersive}
        onSignOut={() => {
          setConfirmingEnd(true)
        }}
      />
      <PageTransition />
      {confirmingEnd ? (
        <Dialog
          title={accessCopy.endTitle}
          onClose={() => {
            setConfirmingEnd(false)
          }}
        >
          <Text tone="muted">{accessCopy.endBody}</Text>
          <DialogActions>
            <Button
              onClick={() => {
                setConfirmingEnd(false)
              }}
            >
              {accessCopy.stay}
            </Button>
            <Button
              variant="quiet"
              onClick={() => {
                pause()
                void signOut()
              }}
            >
              {accessCopy.end}
            </Button>
          </DialogActions>
        </Dialog>
      ) : null}
    </>
  )
}
