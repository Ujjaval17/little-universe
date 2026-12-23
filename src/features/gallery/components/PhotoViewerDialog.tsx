import { useEffect, useRef } from 'react'
import type { SamplePhoto } from '../samplePhotos.ts'
import styles from './GalleryExperience.module.scss'

type PhotoViewerDialogProps = {
  photo: SamplePhoto
  onClose: () => void
}

export function PhotoViewerDialog({ photo, onClose }: PhotoViewerDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.activeElement
    closeRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key === 'Tab') {
        event.preventDefault()
        closeRef.current?.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (previous instanceof HTMLElement) {
        previous.focus()
      }
    }
  }, [onClose])

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={photo.alt}
        onClick={(event) => {
          event.stopPropagation()
        }}
      >
        <button ref={closeRef} type="button" className={styles.button} onClick={onClose}>
          Close
        </button>
        <figure className={styles.figure}>
          <img className={styles.dialogImage} src={photo.src} alt={photo.alt} />
        </figure>
      </div>
    </div>
  )
}
