import { Outlet } from 'react-router-dom'
import styles from './AppShell.module.scss'

export function AppShell() {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#content">
        Skip to content
      </a>
      <main id="content" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
