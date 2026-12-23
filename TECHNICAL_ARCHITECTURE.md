# Technical Architecture — A Little Universe of You

## 1. Stack

| Layer | Choice | Responsibility |
|---|---|---|
| UI | React + TypeScript + Vite | Application |
| Routing | React Router | Owner and guest routes |
| Styling | SCSS or CSS Modules | Design system and component styling |
| UI motion | Motion for React | Route and component transitions |
| 3D | Three.js + React Three Fiber + Drei | Globe, photo tiles, burst and carousel |
| Backend | Supabase | Database, auth, realtime, storage |
| Hosting | Vercel | Static frontend deployment and SPA rewrites |
| Source control | GitHub | Repository and collaboration |
| Tests | Vitest + React Testing Library | Unit/component tests; add Playwright for critical flows if time permits |

Do not add a state management library initially. Use React state/context for local UI state and a small typed data-access layer for Supabase. Add a library only when a concrete need appears.

## 2. Suggested folder structure

```text
src/
  app/
    App.tsx
    router.tsx
    providers/
  assets/
    fonts/
    icons/
  components/
    common/
    navigation/
    motion/
    feedback/
  features/
    intro/
      components/
      hooks/
    home/
      components/
    gallery/
      components/
        MemoryGlobe.tsx
        PhotoTile.tsx
        GlobeBurstTransition.tsx
        MemoryCarousel3D.tsx
        PhotoViewerDialog.tsx
        GalleryFallback.tsx
      hooks/
      utils/
        fibonacciSphere.ts
        galleryMotion.ts
      types.ts
    wishes/
      components/
        WishForm.tsx
        LiveWishStage.tsx
        WishCard.tsx
        WishesArchive.tsx
      hooks/
      services/
      types.ts
    story/
    letter/
  lib/
    supabase/
      client.ts
      types.ts
    validation/
  styles/
    tokens.scss
    global.scss
    motion.scss
  types/
  utils/
  main.tsx
  vite-env.d.ts
supabase/
  migrations/
  functions/
public/
  images/
```

Keep 3D scene components isolated from regular DOM UI. Do not put the entire page inside a Canvas.

## 3. 3D implementation approach

Use React Three Fiber for the 3D scene. Keep surrounding text, navigation, buttons, dialogs and accessibility content in normal DOM.

### Photo globe

- Create a `<Canvas>` with a responsive camera and controlled DPR.
- Generate evenly distributed points on a sphere (Fibonacci sphere is a good starting point).
- For each point, compute position and orientation so a photo plane faces outward along the sphere normal.
- Use a texture atlas or instanced/batched approach if the number of photos/tiles grows. Start simple and profile.
- Each tile should use an optimized image texture. Avoid loading huge originals.
- Apply a restrained shader/material treatment or texture filtering to soften the initial globe. Avoid excessive blur that makes the mosaic unreadable.
- Rotate the parent group slowly.
- Clamp pointer-driven tilt and disable it on coarse-pointer devices if it feels unstable.

### Burst transition

Represent gallery state explicitly:
- `globe`
- `bursting`
- `carousel`
- `photo-view`

On activation:
- Freeze idle globe rotation.
- Calculate each tile's destination on the carousel ring.
- Animate tile position, rotation, scale and blur/focus treatment using a deterministic animation state.
- Preserve tile identity and animate the same tile objects from sphere positions into carousel positions; avoid destroying the globe and mounting a visually unrelated carousel after a delay.
- Use carefully staggered timing and consistent easing. Avoid excessive spring overshoot or abrupt velocity changes.
- Use a single timeline/state progression rather than many unrelated timers.
- Ensure cleanup on unmount and avoid state updates after unmount.
- Support skip/complete behaviour and reduced motion.

The implementation may use `useFrame` for render-loop interpolation and Motion/GSAP for timeline coordination. Choose one primary coordinator for the 3D sequence; do not mix multiple animation engines for the same property.

### Circular carousel

- Position photo planes around a ring using angle = index * (2π / count).
- Use camera perspective and z-depth to establish focus.
- Build the stage and image frames with translucent/frosted glass materials or DOM glass panels layered around the canvas. Keep image textures crisp and unobscured.
- Use restrained highlights, subtle borders and soft shadows; avoid strong glossy reflections that reduce photo clarity.
- Compute active index and animate the ring rotation to bring selected photo to front.
- Support pointer drag and touch swipe, but also expose DOM buttons and keyboard controls.
- Clicking a card opens a DOM dialog or accessible overlay with the large image and metadata.
- Pause auto-motion while pointer/touch/keyboard interaction is active.
- Avoid auto-rotation by default; if enabled, make it subtle and user-controllable.

### Fallback

- Detect WebGL capability and catch Canvas initialization errors.
- Render a DOM-based photo gallery with a simple horizontal carousel if WebGL is unavailable.
- If reduced motion is enabled, avoid burst animation and move directly to a static or gently animated carousel.

## 4. Image pipeline

- Store image metadata separately from image binaries.
- Create responsive sizes (thumbnail, gallery, full view).
- Prefer WebP/AVIF where supported, with appropriate fallback.
- Use descriptive alt text supplied by the owner.
- Lazy-load full-size images.
- Load only visible/near-visible carousel textures.
- Set maximum upload file size and accepted MIME types.
- Never rely on client-provided filenames or MIME types as security validation.
- Do not commit personal photos to a public Git repository.

## 5. Supabase client and data access

- Initialize Supabase using the project URL and anon/publishable key from Vite environment variables.
- Use the anon key only with correctly configured RLS policies.
- Never include the service-role key in frontend environment variables.
- Keep database calls in feature services/hooks rather than directly inside deeply nested UI components.
- Type database rows and API responses.
- Validate guest input server-side as well as client-side.
- Consider a Supabase Edge Function for guest wish creation if rate limiting, CAPTCHA verification or moderation workflow is required.

## 6. Realtime flow

1. Owner route loads and fetches the latest approved wishes.
2. Subscribe to the relevant `wishes` table changes, filtered to approved records if supported by the chosen setup.
3. On an approved insert/update, update the client cache/state.
4. New wishes enter the rotation queue without interrupting the currently displayed wish.
5. On reconnect, fetch changes since the last known timestamp or refetch the latest page.
6. Unsubscribe when the owner page unmounts.

Realtime is not a replacement for the initial database fetch. Always fetch first, then subscribe, and reconcile possible overlap.

## 7. Hosting and deployment

- GitHub is the source repository.
- Vercel connects to GitHub and builds on pushes.
- Configure Vercel environment variables for Supabase URL and anon key.
- Add SPA rewrite/fallback configuration if needed for direct route refresh.
- Configure production and preview environment variables separately.
- Do not expose private environment values in logs or screenshots.
- Add a custom domain only if desired; it is not required for launch.

## 8. Environment variables

Example `.env.example`:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Never commit `.env.local`. Add `.env*` to `.gitignore` while keeping `.env.example`.

## 9. Testing

Minimum:
- Unit tests for sphere point generation and carousel index math.
- Validation tests for guest wish form.
- Tests for loading/error/empty states.
- Realtime subscription cleanup test where practical.
- Manual owner access/RLS tests using an unauthenticated client.
- Manual mobile and reduced-motion tests.
- Production build and direct-route refresh test.

## 10. Performance targets and guardrails

Treat these as goals to measure, not promises:
- Keep initial non-gallery page lightweight.
- Defer loading the 3D gallery until the gallery route/section is opened.
- Avoid shipping high-resolution personal photos in the initial JS bundle.
- Keep the scene's pixel ratio capped on high-DPI devices.
- Use compressed textures and limit simultaneous GPU textures.
- Aim for smooth 60 FPS on capable devices; gracefully reduce complexity on slower devices.
- Avoid long tasks and layout shifts.
- Check bundle size after adding Three.js-related dependencies.

## 11. Suggested dependencies

Install only when needed:
- `react-router-dom`
- `@supabase/supabase-js`
- `motion`
- `three`
- `@react-three/fiber`
- `@react-three/drei`
- `zod` for shared input validation
- `vitest`, `@testing-library/react`, `@testing-library/jest-dom`

Do not add GSAP unless the initial Motion/R3F approach proves inadequate for the specific cinematic timeline. Do not add a UI framework unless there is a demonstrated need.
