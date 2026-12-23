import { useState, type CSSProperties } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { constellationLines, constellationStars, linesTouching, starById } from './constellation.ts'
import styles from './ConstellationMap.module.scss'

const dust = [
  { x: 18, y: 22, delay: '0s' },
  { x: 36, y: 18, delay: '1.2s' },
  { x: 62, y: 20, delay: '0.4s' },
  { x: 78, y: 32, delay: '1.8s' },
  { x: 22, y: 70, delay: '0.8s' },
  { x: 60, y: 74, delay: '1.5s' },
  { x: 34, y: 52, delay: '2.1s' },
  { x: 74, y: 58, delay: '0.6s' },
] as const

export function ConstellationMap() {
  const reducedMotion = usePrefersReducedMotion()
  const { pathname } = useLocation()
  const [litId, setLitId] = useState<string | null>(null)
  const active = constellationStars.find((star) => star.to === pathname)
  const emphasized = linesTouching(litId ?? active?.id ?? null)

  return (
    <nav
      className={reducedMotion ? styles.map : `${styles.map} ${styles.alive}`}
      aria-label="Owner"
      onPointerMove={(event) => {
        if (reducedMotion || event.pointerType !== 'mouse') {
          return
        }
        const bounds = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty('--light-x', `${event.clientX - bounds.left}px`)
        event.currentTarget.style.setProperty('--light-y', `${event.clientY - bounds.top}px`)
      }}
    >
      <div className={styles.light} />
      <svg className={styles.figure} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {constellationLines.map((line) => {
          const from = starById(line.from)
          const to = starById(line.to)
          if (!from || !to) {
            return null
          }
          const hot = emphasized.has(line.id)
          return (
            <line
              key={line.id}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              className={hot ? `${styles.line} ${styles.lineHot}` : styles.line}
            />
          )
        })}
        {dust.map((speck) => (
          <circle
            key={`${speck.x}-${speck.y}`}
            className={styles.dust}
            cx={speck.x}
            cy={speck.y}
            r={0.28}
            style={{ animationDelay: speck.delay }}
          />
        ))}
      </svg>
      <ul className={styles.stars}>
        {constellationStars.map((star) => (
          <li key={star.id}>
            <NavLink
              to={star.to}
              end={star.end}
              className={({ isActive }) =>
                [styles.star, styles[star.tone], isActive ? styles.current : ''].filter(Boolean).join(' ')
              }
              style={
                {
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  '--scale': String(star.scale),
                } as CSSProperties
              }
              aria-label={star.label}
              onPointerEnter={() => {
                setLitId(star.id)
              }}
              onPointerLeave={() => {
                setLitId((current) => (current === star.id ? null : current))
              }}
              onFocus={() => {
                setLitId(star.id)
              }}
              onBlur={() => {
                setLitId((current) => (current === star.id ? null : current))
              }}
            >
              <span className={styles.glyph} aria-hidden="true">
                <span className={styles.flare} />
                <span className={styles.core} />
              </span>
              <span className={styles.label}>{star.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

