import type { ReactNode } from 'react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatDocumentTitle } from '@/utils/documentTitle.ts'
import styles from './PageFrame.module.scss'

type PageFrameProps = {
  title: string
  headingId: string
  quietTitle?: boolean
  children?: ReactNode
}

export function PageFrame({ title, headingId, quietTitle = false, children }: PageFrameProps) {
  useDocumentTitle(formatDocumentTitle(title))
  const pageClass = quietTitle ? `${styles.page} ${styles.quiet}` : styles.page
  const titleClass = quietTitle ? `${styles.title} ${styles.quietTitle}` : styles.title

  return (
    <article className={pageClass} aria-labelledby={headingId}>
      <h1 id={headingId} className={titleClass}>
        {title}
      </h1>
      {children}
    </article>
  )
}
