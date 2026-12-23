import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  capricornFieldStars,
  capricornLines,
  capricornStars,
  linesTouchingStar,
  nearestCapricornStar,
  starById,
  starRadius,
} from '../capricorn.ts'
import styles from './OwnerIntro.module.scss'

export type IntroPointer = {
  clientX: number
  clientY: number
}

type CapricornSkyProps = {
  reducedMotion: boolean
  pointer: IntroPointer | null
  tilt: { x: number; y: number }
}

export function CapricornSky({ reducedMotion, pointer, tilt }: CapricornSkyProps) {
  const figureRef = useRef<SVGSVGElement>(null)
  const [activeStarId, setActiveStarId] = useState<string | null>(null)
  const activeStar = activeStarId ? starById(activeStarId) : undefined
  const litLines = linesTouchingStar(activeStarId)

  useEffect(() => {
    setActiveStarId(nearestStarFromPointer(figureRef.current, pointer)?.id ?? null)
  }, [pointer])

  return (
    <div className={styles.sky} aria-hidden="true">
      <div
        className={styles.figureStage}
        style={
          {
            '--tilt-x': `${reducedMotion ? 0 : tilt.x}deg`,
            '--tilt-y': `${reducedMotion ? 0 : tilt.y}deg`,
          } as CSSProperties
        }
      >
        <svg ref={figureRef} className={styles.figure} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
          {capricornFieldStars.map((star) => (
            <circle key={`${star.x}-${star.y}`} className={styles.fieldStar} cx={star.x} cy={star.y} r={star.r} />
          ))}
          {capricornLines.map((line) => {
            const from = starById(line.from)
            const to = starById(line.to)
            if (!from || !to) {
              return null
            }
            const lit = litLines.has(line.id)
            return (
              <line
                key={line.id}
                className={[
                  styles.figureLine,
                  line.dashed ? styles.figureLineDashed : '',
                  lit ? styles.figureLineLit : '',
                  reducedMotion ? '' : styles.figureLineDraw,
                ]
                  .filter(Boolean)
                  .join(' ')}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
              />
            )
          })}
          {capricornStars.map((star) => {
            const radius = starRadius(star.magnitude)
            const bright = star.magnitude < 3.2
            const active = star.id === activeStar?.id
            return (
              <g key={star.id} className={active ? styles.figureStarActive : undefined}>
                {bright || active ? (
                  <>
                    <line
                      className={styles.figureFlare}
                      x1={star.x - radius * 2.4}
                      y1={star.y}
                      x2={star.x + radius * 2.4}
                      y2={star.y}
                    />
                    <line
                      className={styles.figureFlare}
                      x1={star.x}
                      y1={star.y - radius * 2.4}
                      x2={star.x}
                      y2={star.y + radius * 2.4}
                    />
                  </>
                ) : null}
                <circle className={styles.figureStar} cx={star.x} cy={star.y} r={active ? radius * 1.28 : radius} />
              </g>
            )
          })}
          {activeStar ? (
            <text className={styles.figureLabel} x={activeStar.x} y={activeStar.y - 3.4} textAnchor="middle">
              {activeStar.name}
            </text>
          ) : null}
        </svg>
      </div>
    </div>
  )
}

function nearestStarFromPointer(figure: SVGSVGElement | null, pointer: IntroPointer | null) {
  if (!figure || !pointer) {
    return undefined
  }
  const bounds = figure.getBoundingClientRect()
  if (bounds.width === 0 || bounds.height === 0) {
    return undefined
  }
  const x = ((pointer.clientX - bounds.left) / bounds.width) * 100
  const y = ((pointer.clientY - bounds.top) / bounds.height) * 100
  return nearestCapricornStar(x, y)
}
