# Design Guidelines — A Little Universe of You

## 1. Creative direction

**Dreamy light, immersive, intimate, editorial and tactile.**

The site should feel like a quiet, beautiful universe made for one person. Avoid generic birthday templates, loud party graphics, excessive pink, cartoon balloons, confetti overload and default SaaS UI styling.

The visual identity combines:
- Warm cream surfaces.
- Blush and lavender gradients.
- Delicate atmospheric lighting.
- Refined typography.
- Soft shadows and translucent layers used sparingly.
- Photographs as the primary visual material.

## 2. Colour tokens

Start with these tokens and tune them against real photographs:

| Token | Suggested value | Use |
|---|---|---|
| `--color-cream` | `#FBF7F1` | Main background |
| `--color-ivory` | `#FFFDF9` | Cards and elevated surfaces |
| `--color-blush` | `#EFCFD2` | Warm accent |
| `--color-blush-deep` | `#DDAEB8` | Focus/selected states |
| `--color-lavender` | `#DCD5F1` | Secondary gradient |
| `--color-lavender-deep` | `#AFA2D5` | Accent |
| `--color-ink` | `#39343D` | Main text |
| `--color-muted` | `#827B86` | Secondary text |
| `--color-line` | `rgba(75, 62, 82, .12)` | Borders |

Use gradients as atmosphere, not as a background behind every element. Maintain strong text contrast.

## 3. Typography

Use a restrained pairing:
- Display: elegant serif with personality (for example, `DM Serif Display` or `Cormorant Garamond`).
- Body/UI: highly readable sans-serif (for example, `DM Sans` or `Inter`).

Use no more than two font families. Self-host fonts or use a reliable font provider with fallback stacks. Do not use script fonts for long messages.

## 4. Layout principles

- Use generous whitespace.
- Establish a clear visual hierarchy.
- Avoid dense card grids.
- Use asymmetry intentionally.
- Keep navigation calm and discoverable.
- Keep touch targets at least 44px where practical.
- Use consistent content widths and spacing tokens.
- Do not let decorative elements obstruct text or controls.

## 5. Gallery art direction

### Globe

- The globe is the focal point and should occupy a meaningful portion of the viewport.
- Use a mathematically even distribution of photo tiles across the sphere (Fibonacci sphere or comparable method).
- Tile dimensions may vary subtly, but avoid gaps that destroy the sphere silhouette.
- Apply subtle blur/softening to the initial globe state, plus restrained translucency or atmospheric glow.
- Preserve enough colour and image detail that the sphere visibly reads as a photo mosaic.
- Use soft ambient and directional lighting.
- Keep rotation slow and graceful.
- Pointer parallax should be subtle and clamped.
- Add a quiet interaction hint, not a large instruction panel.

### Burst transition

- The effect should feel like memories gently unfolding, not glass shattering.
- Avoid sharp shards, violent explosion, camera shake, strobe or excessive particles.
- Animate tile positions along deterministic or seeded outward vectors so the transition is stable.
- Blur should reduce as images move into focus.
- Use a clear visual destination: the carousel arrangement.
- Duration should be tuned by testing; target a fluid sequence around 1.0–1.8 seconds, with a reduced-motion alternative.

### Circular carousel

- Use a 3D ring with perspective.
- Selected image should be largest and closest to the camera.
- Side images should be partially visible, smaller and slightly softened.
- Keep controls obvious and accessible.
- Drag/swipe should have momentum but settle predictably.
- Do not make the carousel rotate automatically while the user is interacting.
- Opening a photo should be a focused transition, not a sudden route jump.

## 6. Motion system

Motion must be consistent and purposeful.

Suggested timing:
- Micro-interactions: 120–200ms.
- Standard UI transitions: 200–350ms.
- Route/section transitions: 350–600ms.
- Cinematic reveal: approximately 1.0–1.8s, adjusted after testing.

Suggested easing:
- Standard: ease-out.
- Enter: gentle cubic-bezier such as `cubic-bezier(.2,.8,.2,1)`.
- Exit: slightly faster than enter.
- Avoid spring overshoot for text and essential controls.

Rules:
- Animate transform and opacity where possible.
- Avoid animating layout properties on large elements.
- Do not block navigation until decorative animations finish.
- Support `prefers-reduced-motion`.
- Never autoplay sound.
- Do not use scroll hijacking.
- Avoid continuous motion that drains mobile battery.

## 7. Navigation

- Keep navigation minimal and consistently placed.
- Clearly distinguish the owner experience from guest wish submission.
- Active state must be visible without relying only on colour.
- Use Motion for restrained route transitions.
- Preserve browser back/forward behaviour.
- Ensure direct links and refresh work on every route.

## 8. Wish presentation

- Present one wish at a time in an elegant message card, letter or postcard style.
- Use a readable type size and comfortable line height.
- Sender name should be visually secondary to the message.
- Transition between wishes with a gentle crossfade/slide.
- Never rotate away while the user is actively reading, selecting text or interacting.
- Provide pause, next and previous controls.
- Use a subtle “new wish” indicator for arrivals while paused.

## 9. Responsive behaviour

Desktop:
- Full globe and spatial carousel.
- Pointer parallax and drag support.
- Wider compositions and layered elements.

Tablet:
- Reduce globe tile count/texture resolution as needed.
- Keep controls touch-friendly.
- Avoid overly wide spacing.

Mobile:
- Use touch-first interaction.
- Reduce particle count and render resolution.
- Simplify the 3D scene if performance is limited.
- Keep the globe visually recognizable.
- Carousel should support swipe and clear previous/next buttons.
- Avoid hover-only interactions.
- Ensure text and controls remain readable.
- Provide a non-WebGL fallback.

## 10. Accessibility

- Semantic headings and landmarks.
- Keyboard-operable controls.
- Visible focus indicators.
- Dialog focus management and Escape close.
- Alt text for meaningful photos; decorative imagery gets empty alt.
- Accessible labels for icon-only buttons.
- Contrast that meets WCAG AA where practical.
- Respect reduced-motion preference.
- Do not communicate status through colour alone.
- Ensure carousel controls are usable without drag gestures.

## 11. Quality bar

The site should feel coherent at every scroll position. No placeholder lorem ipsum, arbitrary gradients, inconsistent radii, random animation timings, broken image crops or generic template sections. Use real supplied content and make missing content gracefully optional.
