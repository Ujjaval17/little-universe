import { NavLink } from 'react-router-dom'
import { Button } from '@/components/common/Button.tsx'
import { accessCopy } from '@/features/access/ownerAccess.ts'
import { routes } from '@/types/routes.ts'
import styles from './OwnerNav.module.scss'

type OwnerNavProps = {
  onMap: boolean
  onSky?: boolean
  immersive?: boolean
  onSignOut: () => void
}

export function OwnerNav({ onMap, onSky = false, immersive = false, onSignOut }: OwnerNavProps) {
  const sky = onMap || onSky || immersive
  const barClass = [styles.bar, sky ? styles.sky : '', immersive ? styles.immersive : ''].filter(Boolean).join(' ')

  return (
    <header className={barClass}>
      <NavLink to={routes.ownerHome} className={styles.wordmark} end>
        A Little Universe
      </NavLink>
      {onMap ? null : (
        <nav className={styles.cluster} aria-label="Owner">
          <NavLink to={routes.ownerHome} className={sky ? `${styles.link} ${styles.skyTool}` : styles.link} end>
            Star map
          </NavLink>
        </nav>
      )}
      <div className={styles.tools}>
        <Button variant="quiet" className={sky ? styles.skyTool : undefined} onClick={onSignOut}>
          {accessCopy.end}
        </Button>
      </div>
    </header>
  )
}
