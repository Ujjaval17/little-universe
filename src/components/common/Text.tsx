import type { ReactNode } from 'react'
import styles from './Text.module.scss'

type TextProps = {
  children: ReactNode
  tone?: 'body' | 'muted'
  size?: 'body' | 'small'
  className?: string
}

export function Text({ children, tone = 'body', size = 'body', className }: TextProps) {
  const classes = [
    styles.text,
    tone === 'muted' ? styles.muted : '',
    size === 'small' ? styles.small : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return <p className={classes}>{children}</p>
}
