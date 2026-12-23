import { afterEach, describe, expect, it, vi } from 'vitest'
import { AudioEngine } from './audioEngine.ts'
import { firstGallerySong, musicTracks } from './musicConfig.ts'

class FakeAudio extends EventTarget {
  src = ''
  loop = false
  muted = false
  volume = 1
  paused = true
  currentTime = 0
  readyState = 4
  error: MediaError | null = null
  preload = 'auto'

  setAttribute(): void {
    return undefined
  }

  getAttribute(name: string): string | null {
    return name === 'src' ? this.src || null : null
  }

  removeAttribute(name: string): void {
    if (name === 'src') {
      this.src = ''
    }
  }

  load(): void {
    return undefined
  }

  play(): Promise<void> {
    this.paused = false
    return Promise.resolve()
  }

  pause(): void {
    this.paused = true
  }
}

function createEngine(audios: FakeAudio[]) {
  return new AudioEngine({
    crossfadeMs: 0,
    createContext: () => null,
    createAudio: () => {
      const audio = new FakeAudio()
      audios.push(audio)
      return audio as unknown as HTMLAudioElement
    },
  })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('audio engine', () => {
  it('creates only two audio elements and does not play until asked', async () => {
    const audios: FakeAudio[] = []
    const engine = createEngine(audios)

    await engine.prepare(musicTracks.landing)

    expect(engine.getAudioElementCount()).toBe(2)
    expect(audios).toHaveLength(2)
    expect(audios.every((audio) => audio.paused)).toBe(true)
    engine.dispose()
  })

  it('keeps the same track playing without restarting it', async () => {
    const audios: FakeAudio[] = []
    const engine = createEngine(audios)

    await engine.play(musicTracks.constellation)
    const active = audios.find((audio) => !audio.paused)
    expect(active).toBeDefined()
    if (!active) {
      return
    }
    active.currentTime = 12

    await engine.transitionTo(musicTracks.constellation, true)

    expect(active.paused).toBe(false)
    expect(active.currentTime).toBe(12)
    engine.dispose()
  })

  it('crossfades to a different track and stops the previous one', async () => {
    const audios: FakeAudio[] = []
    const engine = createEngine(audios)

    await engine.play(musicTracks.landing)
    await engine.transitionTo(firstGallerySong(), true)

    const playing = audios.filter((audio) => !audio.paused)
    expect(playing).toHaveLength(1)
    expect(playing[0]?.src).toBe(firstGallerySong().src)
    expect(engine.getSnapshot().trackId).toBe('gallery-1')
    engine.dispose()
  })

  it('does not download a track while playback is paused', async () => {
    const audios: FakeAudio[] = []
    const engine = createEngine(audios)

    await engine.transitionTo(firstGallerySong(), false)

    expect(engine.getSnapshot().trackId).toBe('gallery-1')
    expect(audios.every((audio) => audio.src === '')).toBe(true)
    expect(audios.every((audio) => audio.paused)).toBe(true)
    engine.dispose()
  })

  it('does not loop gallery songs and reports when one finishes', async () => {
    const audios: FakeAudio[] = []
    const engine = createEngine(audios)
    const finished: Array<string | null> = []
    engine.onEnded((trackId) => {
      finished.push(trackId)
    })

    await engine.play(firstGallerySong())
    const active = audios.find((audio) => !audio.paused)
    expect(active?.loop).toBe(false)
    active?.dispatchEvent(new Event('ended'))

    expect(finished).toEqual(['gallery-1'])
    expect(engine.getSnapshot().playing).toBe(false)
    engine.dispose()
  })

  it('stays paused when the browser blocks autoplay', async () => {
    const audios: FakeAudio[] = []
    const engine = createEngine(audios)
    const audio = audios[0]
    if (!audio) {
      throw new Error('Expected an audio slot.')
    }
    audio.play = () => Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'))

    await engine.play(firstGallerySong())

    expect(engine.getSnapshot().playing).toBe(false)
    expect(engine.getSnapshot().error).toBeNull()
    engine.dispose()
  })

  it('reports a failed load without throwing out of the snapshot', async () => {
    const audios: FakeAudio[] = []
    const engine = new AudioEngine({
      crossfadeMs: 0,
      createContext: () => null,
      createAudio: () => {
        const audio = new FakeAudio()
        audio.readyState = 0
        audio.load = () => {
          audio.error = { code: 4 } as MediaError
          audio.dispatchEvent(new Event('error'))
        }
        audios.push(audio)
        return audio as unknown as HTMLAudioElement
      },
    })

    await expect(engine.prepare(musicTracks.wishes)).rejects.toThrow('This track could not be loaded.')
    expect(engine.getSnapshot().error).toBe('This track could not be loaded.')
    engine.dispose()
  })
})
