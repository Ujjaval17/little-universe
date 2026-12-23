# Implementation Checklist

Use this file as the phase-by-phase execution tracker. Cursor should update checkboxes only after implementation and verification.

## Phase 0 — Decisions and assets

- [ ] Confirm birthday person's display name and birthday timezone.
- [ ] Collect approved photographs.
- [ ] Decide captions/alt text and ordering.
- [ ] Prepare the personal birthday message and optional letter.
- [ ] Decide owner authentication method.
- [x] Decide whether wishes require moderation.
- [x] Decide whether guest photo attachments are excluded from first release.
- [ ] Create GitHub repository.
- [ ] Create Supabase project.
- [ ] Create Vercel project.

## Phase 1 — Foundation

- [x] Initialize React + TypeScript + Vite.
- [x] Configure React Router.
- [x] Add global design tokens and typography.
- [x] Configure lint, typecheck and test scripts.
- [x] Add `.env.example` and `.gitignore`.
- [x] Create Supabase client module.
- [x] Configure Vercel deployment and SPA route fallback.
- [x] Verify direct route refresh works.
- [x] Add app-level loading and error boundaries.

**Exit criteria:** clean build, route skeletons work, environment variables are not committed.

## Phase 2 — Design system and owner shell

- [x] Build responsive navigation.
- [x] Build reusable buttons, dialog, typography and feedback components.
- [x] Implement owner access guard.
- [x] Build owner home page shell.
- [x] Build first-visit intro and replay/skip behaviour.
- [x] Implement route transitions.
- [x] Add reduced-motion support.

**Exit criteria:** owner flow is navigable with placeholder content and works on mobile.

## Phase 3 — 3D gallery prototype

- [x] Add Three.js, React Three Fiber and Drei.
- [x] Create a minimal R3F Canvas with responsive camera.
- [x] Implement Fibonacci sphere point generation.
- [x] Render placeholder photo tiles on a spherical surface with no visible base sphere or wireframe.
- [x] Tune tile density, spacing and camera framing so the globe reads as a complete, balanced sphere made only of images.
- [x] Add intentional soft blur/atmospheric treatment while keeping photos recognizable.
- [x] Add slow idle rotation and subtle pointer parallax.
- [x] Implement click/tap activation.
- [x] Implement controlled outward burst transition.
- [x] Resolve tiles into a 3D circular carousel.
- [x] Implement selected photo focus/scale/depth.
- [x] Add refined glass-like carousel stage and photo frames while keeping photo content sharp.
- [x] Verify globe-to-carousel motion is continuous, smooth and not a hard cut.
- [x] Add drag, swipe, keyboard and button navigation.
- [x] Add enlarged photo dialog and metadata.
- [x] Add WebGL/reduced-motion fallback.
- [x] Profile and tune mobile performance.

**Exit criteria:** the complete globe → burst → carousel flow works with placeholder photos on desktop and mobile.

## Phase 4 — Real photo content

- [ ] Create storage buckets and upload approved photos.
- [ ] Generate optimized thumbnails/gallery images.
- [ ] Add photo metadata and alt text.
- [ ] Connect gallery data to Supabase or a typed content source.
- [ ] Lazy-load images/textures.
- [ ] Verify no private photos are exposed publicly.

**Exit criteria:** actual approved photographs display correctly and load efficiently.

## Phase 5 — Guest wish flow

- [x] Create `wishes` table and migration.
- [x] Implement guest form.
- [x] Add client and server validation.
- [x] Implement safe submission path.
- [x] Add rate limiting/anti-spam.
- [x] Add success/error/loading states.
- [x] Decide and implement moderation status.
- [x] Verify anonymous users cannot read or alter wishes.

**Exit criteria:** guests can submit valid wishes and cannot access owner data or moderation actions.

## Phase 6 — Owner wishes experience

- [ ] Fetch approved wishes.
- [ ] Implement realtime subscription.
- [ ] Implement one-at-a-time animated wish display.
- [ ] Add pause/resume and manual controls.
- [ ] Queue new wishes without interrupting reading.
- [ ] Implement archive pagination.
- [ ] Add sender search if time permits.
- [ ] Add owner moderation/removal.
- [ ] Add reconnect and catch-up behaviour.

**Exit criteria:** approved wishes appear without refresh and remain available in the archive.

## Phase 7 — Personal touches

- [ ] Add supplied birthday message.
- [ ] Add supplied personal letter if desired.
- [x] Add optional audio only after explicit user interaction.
- [ ] Add tasteful birthday statistics if desired.
- [ ] Add one or two small Easter eggs only if core quality is complete.

**Exit criteria:** no generic or invented personal content remains.

## Phase 8 — QA and launch

- [ ] Test desktop Chrome, Firefox and Safari where available.
- [ ] Test iOS Safari and Android Chrome.
- [ ] Test reduced-motion mode.
- [ ] Test keyboard navigation and dialogs.
- [ ] Test WebGL failure fallback.
- [ ] Test simultaneous guest submissions.
- [ ] Test realtime disconnect/reconnect.
- [ ] Test owner access and RLS with anonymous/authenticated clients.
- [ ] Check image compression and loading.
- [ ] Check browser console and production build.
- [ ] Verify Vercel environment variables.
- [ ] Verify public guest link and owner-only link.
- [ ] Test direct refresh on all routes.
- [ ] Export/backup wishes before launch.
- [ ] Perform final content and spelling review.

## Cursor phase prompt template

> Read the project documentation and current checklist. Implement only **Phase [N]**. First inspect the current code and identify relevant files. Do not rewrite unrelated working code. Follow the design and architecture documents. Add/update tests for the behaviour. Run typecheck, lint, tests and production build where available. Update this checklist only for tasks actually completed. At the end, report changed files, commands/results, screenshots or manual checks needed, and unresolved risks. Do not silently skip acceptance criteria.
