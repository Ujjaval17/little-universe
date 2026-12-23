/**
 * Seconds. Keep aligned with the CSS custom properties in motion.scss.
 * Route transitions sit in the 350–600ms range from the design guidelines.
 * The cinematic duration is reserved for the intro reveal.
 */
export const motionDuration = {
  micro: 0.16,
  standard: 0.28,
  route: 0.5,
  exit: 0.32,
  cinematic: 1.4,
} as const

export const motionEase = {
  enter: [0.2, 0.8, 0.2, 1],
  exit: [0.4, 0, 1, 1],
} as const
