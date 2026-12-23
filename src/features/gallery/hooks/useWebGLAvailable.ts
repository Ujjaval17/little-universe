import { useState } from 'react'

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') {
    return false
  }

  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function useWebGLAvailable(): boolean {
  const [available] = useState(isWebGLAvailable)
  return available
}
