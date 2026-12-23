/** Pixel widths aligned with src/styles/breakpoints.scss. */
export const breakpoints = {
  tablet: 768,
  desktop: 1024,
  wide: 1280,
} as const

export type Breakpoint = keyof typeof breakpoints
