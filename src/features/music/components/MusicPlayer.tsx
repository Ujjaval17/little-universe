import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { routes } from '@/types/routes.ts'
import { isSkyMusicPath, musicCopy } from '../musicConfig.ts'
import { useMusic } from '../useMusic.ts'
import styles from './MusicPlayer.module.scss'

export function MusicPlayer() {
  const { pathname } = useLocation()
  const { playing, muted, error, canSkip, silent, togglePlay, toggleMute, next } = useMusic()
  const [expanded, setExpanded] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  if (silent) {
    return null
  }
  const sky = isSkyMusicPath(pathname)
  const gallery = pathname === routes.gallery || pathname === '/gallery-lab'
  const wishes = pathname === routes.wishes
  const status = error ? musicCopy.unavailable : muted ? musicCopy.muted : playing ? musicCopy.playing : musicCopy.paused
  const playerClass = [
    styles.player,
    sky ? styles.sky : '',
    gallery ? styles.gallery : '',
    wishes ? styles.wishes : '',
    expanded ? styles.expanded : '',
    playing && !muted && !reducedMotion ? styles.live : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <aside className={playerClass} aria-label={musicCopy.region}>
      <div className={styles.bars} aria-hidden="true">
        <span className={styles.bar} />
        <span className={styles.bar} />
        <span className={styles.bar} />
      </div>
      {error || expanded ? (
        <div className={styles.meta}>
          <p className={styles.status}>{status}</p>
        </div>
      ) : null}
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.control}
          aria-pressed={playing}
          aria-label={playing ? musicCopy.pause : musicCopy.play}
          onClick={() => {
            void togglePlay()
          }}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        {canSkip ? (
          <button
            type="button"
            className={styles.control}
            aria-label={musicCopy.next}
            onClick={() => {
              void next()
            }}
          >
            <NextIcon />
          </button>
        ) : null}
        <button
          type="button"
          className={styles.control}
          aria-pressed={muted}
          aria-label={muted ? musicCopy.unmute : musicCopy.mute}
          onClick={toggleMute}
        >
          {muted ? <MutedIcon /> : <MuteIcon />}
        </button>
        <button
          type="button"
          className={styles.control}
          aria-expanded={expanded}
          aria-label={expanded ? musicCopy.collapse : musicCopy.expand}
          onClick={() => {
            setExpanded((current) => !current)
          }}
        >
          <ExpandIcon expanded={expanded} />
        </button>
      </div>
    </aside>
  )
}

function PlayIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 6.5v11l9-5.5-9-5.5Z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 6h3.2v12H7V6Zm6.8 0H17v12h-3.2V6Z" />
    </svg>
  )
}

function MuteIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 9.5h3.2L12 6v12l-4.3-3.5H4.5v-5Z" />
      <path d="M15.2 9.2a3.4 3.4 0 0 1 0 5.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function MutedIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 9.5h3.2L12 6v12l-4.3-3.5H4.5v-5Z" />
      <path d="m15.2 9.2 4.2 5.6m0-5.6-4.2 5.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function NextIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 6.5v11l8.2-5.5L7 6.5Zm9.2 0H18v11h-1.8V6.5Z" />
    </svg>
  )
}

function ExpandIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      {expanded ? <path d="M7 14.5 12 9.5l5 5-1.4 1.4L12 12.3l-3.6 3.6L7 14.5Z" /> : <path d="M7 9.5 12 14.5l5-5 1.4 1.4L12 17.3 5.6 10.9 7 9.5Z" />}
    </svg>
  )
}
