import { GalleryExperience } from '@/features/gallery/components/GalleryExperience.tsx'
import { pageTitles } from '@/types/routes.ts'
import styles from './OwnerPages.module.scss'

export function GalleryPage() {
  return (
    <div className={styles.gallery}>
      <h1 className={styles.pageTitle}>{pageTitles.gallery}</h1>
      <GalleryExperience embedded />
    </div>
  )
}
