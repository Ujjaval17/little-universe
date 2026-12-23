import { musicCopy, musicSettings, type MusicTrack, type MusicTrackId } from './musicConfig.ts'

export type AudioEngineSnapshot = {
  trackId: MusicTrackId | null
  playing: boolean
  muted: boolean
  fading: boolean
  error: string | null
}

export type AudioEngineOptions = {
  volume?: number
  crossfadeMs?: number
  createAudio?: () => HTMLAudioElement
  createContext?: () => AudioContext | null
}

type Slot = {
  audio: HTMLAudioElement
  gain: GainNode | null
  source: MediaElementAudioSourceNode | null
  trackId: MusicTrackId | null
}

type Listener = (snapshot: AudioEngineSnapshot) => void
type EndedListener = (trackId: MusicTrackId | null) => void

type AudioContextWindow = Window & {
  webkitAudioContext?: typeof AudioContext
}

function isAutoplayBlocked(cause: unknown): boolean {
  return cause instanceof DOMException && cause.name === 'NotAllowedError'
}

function defaultCreateAudio(): HTMLAudioElement {
  const audio = new Audio()
  audio.preload = 'none'
  audio.loop = true
  audio.setAttribute('playsinline', '')
  return audio
}

function defaultCreateContext(): AudioContext | null {
  const audioWindow = window as AudioContextWindow
  const Context = window.AudioContext ?? audioWindow.webkitAudioContext
  if (!Context) {
    return null
  }
  try {
    return new Context()
  } catch {
    return null
  }
}

function resetPlaybackTime(audio: HTMLAudioElement): void {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
    return
  }
  try {
    audio.currentTime = 0
  } catch {
    // Seeking can fail before metadata is ready, including in jsdom.
  }
}

function waitForReady(audio: HTMLAudioElement): Promise<void> {
  if (audio.error) {
    return Promise.reject(new Error(musicCopy.unavailable))
  }
  if (audio.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new Error(musicCopy.unavailable))
    }, 8000)
    const cleanup = () => {
      window.clearTimeout(timeout)
      audio.removeEventListener('canplay', onReady)
      audio.removeEventListener('loadeddata', onReady)
      audio.removeEventListener('error', onError)
    }
    const onReady = () => {
      cleanup()
      resolve()
    }
    const onError = () => {
      cleanup()
      reject(new Error(musicCopy.unavailable))
    }
    audio.addEventListener('canplay', onReady)
    audio.addEventListener('loadeddata', onReady)
    audio.addEventListener('error', onError)
  })
}

export class AudioEngine {
  private readonly volume: number
  private readonly crossfadeMs: number
  private readonly createAudio: () => HTMLAudioElement
  private readonly createContext: () => AudioContext | null
  private readonly listeners = new Set<Listener>()
  private readonly endedListeners = new Set<EndedListener>()
  private readonly endedCleanups: Array<() => void> = []
  private readonly slots: [Slot, Slot]
  private context: AudioContext | null = null
  private activeIndex = 0
  private fadeFrame: number | null = null
  private fadeToken = 0
  private muted = false
  private playing = false
  private fading = false
  private error: string | null = null
  private disposed = false
  private loadToken = 0

  constructor(options: AudioEngineOptions = {}) {
    this.volume = options.volume ?? musicSettings.defaultVolume
    this.crossfadeMs = options.crossfadeMs ?? musicSettings.crossfadeMs
    this.createAudio = options.createAudio ?? defaultCreateAudio
    this.createContext = options.createContext ?? defaultCreateContext
    this.slots = [this.createSlot(), this.createSlot()]
    this.applyOutputLevels(1, 0)
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    listener(this.getSnapshot())
    return () => {
      this.listeners.delete(listener)
    }
  }

  onEnded(listener: EndedListener): () => void {
    this.endedListeners.add(listener)
    return () => {
      this.endedListeners.delete(listener)
    }
  }

  getSnapshot(): AudioEngineSnapshot {
    return {
      trackId: this.activeSlot().trackId,
      playing: this.playing,
      muted: this.muted,
      fading: this.fading,
      error: this.error,
    }
  }

  getAudioElementCount(): number {
    return this.slots.length
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    for (const slot of this.slots) {
      slot.audio.muted = muted
    }
    this.applyCurrentMix()
    this.emit()
  }

  async prepare(track: MusicTrack): Promise<void> {
    if (this.disposed) {
      return
    }
    if (!this.needsLoad(this.activeSlot(), track)) {
      return
    }
    await this.loadInto(this.activeSlot(), track)
  }

  async play(track: MusicTrack): Promise<void> {
    if (this.disposed) {
      return
    }

    this.ensureContext()
    this.resumeContext()

    try {
      if (this.needsLoad(this.activeSlot(), track)) {
        await this.loadInto(this.activeSlot(), track)
      }
      this.applyOutputLevels(1, 0)
      await this.activeSlot().audio.play()
      if (this.activeSlot().audio.paused) {
        this.playing = false
        this.emit()
        return
      }
      this.playing = true
      this.error = null
      this.emit()
    } catch (cause) {
      this.playing = false
      this.error = isAutoplayBlocked(cause) ? null : musicCopy.unavailable
      this.emit()
    }
  }

  pause(): void {
    this.cancelFade(true)
    for (const slot of this.slots) {
      slot.audio.pause()
    }
    this.playing = false
    this.emit()
  }

  async transitionTo(track: MusicTrack, shouldPlay: boolean): Promise<void> {
    if (this.disposed) {
      return
    }

    const active = this.activeSlot()
    if (active.trackId === track.id && !this.error && !this.needsLoad(active, track)) {
      if (shouldPlay && !this.playing) {
        await this.play(track)
      }
      return
    }

    if (!shouldPlay) {
      this.cancelFade(true)
      active.audio.pause()
      active.trackId = track.id
      this.playing = false
      this.emit()
      return
    }

    if (!this.playing || !active.trackId) {
      await this.play(track)
      return
    }

    await this.crossfadeTo(track)
  }

  async prefetch(track: MusicTrack): Promise<void> {
    if (this.disposed || !this.playing) {
      return
    }
    const idle = this.idleSlot()
    if (!this.needsLoad(idle, track)) {
      return
    }
    idle.audio.preload = 'auto'
    const previousError = this.error
    try {
      await this.loadInto(idle, track)
    } catch {
      idle.trackId = null
      this.error = previousError
      this.emit()
    }
  }

  dispose(): void {
    this.disposed = true
    this.cancelFade(false)
    this.loadToken += 1
    for (const cleanup of this.endedCleanups) {
      cleanup()
    }
    this.endedCleanups.length = 0
    for (const slot of this.slots) {
      slot.audio.pause()
      slot.audio.removeAttribute('src')
      try {
        slot.audio.load()
      } catch {
        // Some environments reject media reloads during teardown.
      }
      slot.source?.disconnect()
      slot.gain?.disconnect()
    }
    if (this.context && this.context.state !== 'closed') {
      void this.context.close()
    }
    this.context = null
    this.listeners.clear()
    this.endedListeners.clear()
    this.playing = false
    this.fading = false
  }

  private createSlot(): Slot {
    const slot: Slot = {
      audio: this.createAudio(),
      gain: null,
      source: null,
      trackId: null,
    }
    const onEnded = () => {
      this.handleSlotEnded(slot)
    }
    slot.audio.addEventListener('ended', onEnded)
    this.endedCleanups.push(() => {
      slot.audio.removeEventListener('ended', onEnded)
    })
    return slot
  }

  private handleSlotEnded(slot: Slot): void {
    if (this.disposed || slot !== this.activeSlot() || slot.audio.loop) {
      return
    }
    this.playing = false
    this.emit()
    for (const listener of this.endedListeners) {
      listener(slot.trackId)
    }
  }

  private needsLoad(slot: Slot, track: MusicTrack): boolean {
    return slot.trackId !== track.id || slot.audio.getAttribute('src') !== track.src || Boolean(this.error)
  }

  private activeSlot(): Slot {
    return this.slots[this.activeIndex] ?? this.slots[0]
  }

  private idleSlot(): Slot {
    return this.slots[this.activeIndex === 0 ? 1 : 0] ?? this.slots[1]
  }

  private ensureContext(): void {
    if (this.context || this.disposed) {
      return
    }
    this.context = this.createContext()
    if (!this.context) {
      return
    }

    this.attachGraphIfRunning()
  }

  private attachGraphIfRunning(): void {
    if (!this.context || this.context.state !== 'running' || this.disposed) {
      return
    }

    for (const slot of this.slots) {
      if (slot.source) {
        continue
      }
      try {
        slot.source = this.context.createMediaElementSource(slot.audio)
        slot.gain = this.context.createGain()
        slot.source.connect(slot.gain)
        slot.gain.connect(this.context.destination)
      } catch {
        slot.source = null
        slot.gain = null
      }
    }
    this.applyCurrentMix()
  }

  private resumeContext(): void {
    if (!this.context || this.context.state !== 'suspended') {
      this.attachGraphIfRunning()
      return
    }

    void this.context
      .resume()
      .then(() => {
        this.attachGraphIfRunning()
      })
      .catch(() => undefined)
  }

  private async loadInto(slot: Slot, track: MusicTrack): Promise<void> {
    const token = this.loadToken + 1
    this.loadToken = token
    slot.trackId = track.id
    slot.audio.loop = track.loop
    slot.audio.muted = this.muted
    slot.audio.preload = 'auto'
    if (slot.audio.getAttribute('src') !== track.src) {
      slot.audio.src = track.src
      slot.audio.load()
    }

    try {
      await waitForReady(slot.audio)
      if (this.disposed || token !== this.loadToken) {
        return
      }
      this.error = null
    } catch {
      if (this.disposed || token !== this.loadToken) {
        return
      }
      this.error = musicCopy.unavailable
      this.emit()
      throw new Error(musicCopy.unavailable)
    }
  }

  private async crossfadeTo(track: MusicTrack): Promise<void> {
    const outgoing = this.activeSlot()
    const incoming = this.idleSlot()
    this.cancelFade(false)
    const token = this.fadeToken + 1
    this.fadeToken = token
    this.fading = true
    this.emit()

    try {
      await this.loadInto(incoming, track)
      if (this.disposed || token !== this.fadeToken) {
        return
      }

      this.ensureContext()
      this.resumeContext()
      resetPlaybackTime(incoming.audio)
      this.setSlotLevel(incoming, 0)
      await incoming.audio.play()

      await this.fade(outgoing, incoming, token)
      if (this.disposed || token !== this.fadeToken) {
        return
      }

      outgoing.audio.pause()
      resetPlaybackTime(outgoing.audio)
      this.activeIndex = this.activeIndex === 0 ? 1 : 0
      this.applyOutputLevels(1, 0)
      this.playing = true
      this.fading = false
      this.error = null
      this.emit()
    } catch {
      if (this.disposed || token !== this.fadeToken) {
        return
      }
      incoming.audio.pause()
      this.setSlotLevel(incoming, 0)
      this.setSlotLevel(outgoing, 1)
      this.fading = false
      this.playing = !outgoing.audio.paused
      this.error = musicCopy.unavailable
      this.emit()
    }
  }

  private fade(outgoing: Slot, incoming: Slot, token: number): Promise<void> {
    if (this.crossfadeMs <= 0) {
      this.setSlotLevel(outgoing, 0)
      this.setSlotLevel(incoming, 1)
      return Promise.resolve()
    }

    return new Promise((resolve) => {
      const started = performance.now()
      const tick = (now: number) => {
        if (this.disposed || token !== this.fadeToken) {
          resolve()
          return
        }
        const progress = Math.min(1, (now - started) / this.crossfadeMs)
        this.setSlotLevel(outgoing, 1 - progress)
        this.setSlotLevel(incoming, progress)
        if (progress < 1) {
          this.fadeFrame = requestAnimationFrame(tick)
          return
        }
        this.fadeFrame = null
        resolve()
      }
      this.fadeFrame = requestAnimationFrame(tick)
    })
  }

  private cancelFade(restoreActive: boolean): void {
    this.fadeToken += 1
    if (this.fadeFrame !== null) {
      cancelAnimationFrame(this.fadeFrame)
      this.fadeFrame = null
    }
    if (this.fading) {
      this.idleSlot().audio.pause()
    }
    this.fading = false
    if (restoreActive) {
      this.applyOutputLevels(1, 0)
    }
  }

  private applyCurrentMix(): void {
    if (this.fading) {
      return
    }
    this.applyOutputLevels(1, 0)
  }

  private applyOutputLevels(activeLevel: number, idleLevel: number): void {
    this.setSlotLevel(this.activeSlot(), activeLevel)
    this.setSlotLevel(this.idleSlot(), idleLevel)
  }

  private setSlotLevel(slot: Slot, level: number): void {
    const next = Math.min(1, Math.max(0, this.muted ? 0 : this.volume * level))
    if (slot.gain) {
      slot.gain.gain.value = next
      try {
        slot.audio.volume = 1
      } catch {
        // Volume can be ignored or rejected by some browser media implementations.
      }
      return
    }
    try {
      slot.audio.volume = next
    } catch {
      // Keep playback going if the element rejects a volume write.
    }
  }

  private emit(): void {
    const snapshot = this.getSnapshot()
    for (const listener of this.listeners) {
      listener(snapshot)
    }
  }
}
