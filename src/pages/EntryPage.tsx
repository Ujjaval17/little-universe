import { ButtonLink } from '@/components/common/Button.tsx'
import { PageFrame } from '@/components/layout/PageFrame.tsx'
import { pageTitles, routes } from '@/types/routes.ts'
import styles from './EntryPage.module.scss'

export function EntryPage() {
  return (
    <PageFrame title={pageTitles.entry} headingId="entry-title">
      <nav className={styles.choices} aria-label="Public">
        <ButtonLink to={routes.wish}>Leave a wish</ButtonLink>
        <ButtonLink to={routes.ownerHome} variant="quiet">
          Login
        </ButtonLink>
      </nav>
    </PageFrame>
  )
}
