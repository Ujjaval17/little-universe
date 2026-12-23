import { useEffect, useRef } from 'react'
import { letterTiming } from './letterSequence.ts'
import styles from './LetterConfetti.module.scss'

const CONFETTI_COLORS = ['#efcfd2', '#dcd5f1', '#fbf7f1', '#c6b48a'] as const
const PIECE_COUNT = 36

type PaperPiece = {
  x: number
  y: number
  vx: number
  vy: number
  width: number
  height: number
  rotation: number
  spin: number
  color: string
}

type LetterConfettiProps = {
  onDone: () => void
}

export function LetterConfetti({ onDone }: LetterConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    if (!canvas || !parent) {
      return
    }
    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    const width = parent.clientWidth
    const height = parent.clientHeight
    if (width === 0 || height === 0) {
      return
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(width * pixelRatio)
    canvas.height = Math.floor(height * pixelRatio)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

    const pieces = createPieces(width, height)
    const started = performance.now()
    let frame = 0
    let stopped = false

    const draw = (now: number) => {
      if (stopped) {
        return
      }
      const elapsed = now - started
      const progress = Math.min(elapsed / letterTiming.confettiMs, 1)
      context.clearRect(0, 0, width, height)

      for (const piece of pieces) {
        piece.vy += 0.042
        piece.x += piece.vx
        piece.y += piece.vy
        piece.rotation += piece.spin
        piece.vx *= 0.992
        context.save()
        context.translate(piece.x, piece.y)
        context.rotate(piece.rotation)
        context.globalAlpha = Math.max(0, 1 - progress)
        context.fillStyle = piece.color
        context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height)
        context.restore()
      }

      if (progress < 1) {
        frame = window.requestAnimationFrame(draw)
        return
      }

      context.clearRect(0, 0, width, height)
      onDoneRef.current()
    }

    frame = window.requestAnimationFrame(draw)
    return () => {
      stopped = true
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={canvasRef} className={styles.confetti} data-testid="letter-confetti" aria-hidden="true" />
}

function createPieces(width: number, height: number): PaperPiece[] {
  return Array.from({ length: PIECE_COUNT }, () => {
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)] ?? CONFETTI_COLORS[0]
    return {
      x: width * (0.28 + Math.random() * 0.44),
      y: height * (0.18 + Math.random() * 0.12),
      vx: (Math.random() - 0.5) * 2.6,
      vy: -1.6 - Math.random() * 2.1,
      width: 4 + Math.random() * 4,
      height: 6 + Math.random() * 6,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.14,
      color,
    }
  })
}
