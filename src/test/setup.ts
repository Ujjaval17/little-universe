import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
})

if (window.HTMLMediaElement) {
  Object.defineProperty(window.HTMLMediaElement.prototype, 'readyState', {
    configurable: true,
    get() {
      return 4
    },
  })

  window.HTMLMediaElement.prototype.play = function play() {
    Object.defineProperty(this, 'paused', { configurable: true, get: () => false })
    return Promise.resolve()
  }

  window.HTMLMediaElement.prototype.pause = function pause() {
    Object.defineProperty(this, 'paused', { configurable: true, get: () => true })
  }

  window.HTMLMediaElement.prototype.load = function load() {
    return undefined
  }
}

if (typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  })
}
