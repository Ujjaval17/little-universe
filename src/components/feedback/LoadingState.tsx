import styles from './status.module.scss'

export function LoadingState() {
  return (
    <p className={styles.panel} role="status" aria-live="polite">
      Loading
    </p>
  )
}
