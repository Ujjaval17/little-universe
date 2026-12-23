import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { formatDocumentTitle } from '@/utils/documentTitle.ts'
import { pageTitles } from '@/types/routes.ts'
import { ConstellationMap } from './ConstellationMap.tsx'
import { ConstellationSky } from './ConstellationSky.tsx'
import styles from './ConstellationMap.module.scss'

export function ConstellationExperience() {
  const reducedMotion = usePrefersReducedMotion()
  useDocumentTitle(formatDocumentTitle(pageTitles.ownerHome))

  return (
    <div className={styles.stage}>
      <h1 className={styles.pageTitle}>{pageTitles.ownerHome}</h1>
      <ConstellationSky reducedMotion={reducedMotion} />
      <ConstellationMap />
    </div>
  )
}
