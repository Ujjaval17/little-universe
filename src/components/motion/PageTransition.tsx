import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Outlet, useLocation } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { motionDuration, motionEase } from '@/styles/motion.ts'
import styles from './PageTransition.module.scss'

type PageTransitionProps = {
  children?: ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation()
  const prefersReducedMotion = usePrefersReducedMotion()
  const content = children ?? <Outlet />

  if (prefersReducedMotion) {
    return <div className={styles.stage}>{content}</div>
  }

  return (
    <motion.div
      key={location.pathname}
      className={styles.stage}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: motionDuration.route, ease: motionEase.enter }}
    >
      {content}
    </motion.div>
  )
}
