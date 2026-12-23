# Project Plan — A Little Universe of You

## 1. Product summary

Create a public, polished birthday experience dedicated entirely to one person. The site has two distinct entry points:

- **Owner experience:** a private link where she discovers the surprise, explores her photographs, sees incoming birthday wishes and revisits the complete wishes archive.
- **Guest experience:** a public link where friends can leave a birthday wish, optionally with a name and approved photo attachment.

The website must be emotionally warm, visually distinctive, fast, responsive and reliable. New approved wishes should appear on the owner's page in near real time without a refresh.

## 2. Goals

1. Deliver a memorable first-visit surprise.
2. Make the photo gallery the visual centrepiece through an immersive 3D photo globe and circular 3D carousel.
3. Allow guests to submit wishes with minimal friction.
4. Show new wishes on the owner experience in near real time.
5. Preserve all approved wishes in a browsable archive.
6. Work well on modern mobile and desktop browsers.
7. Keep the implementation maintainable and straightforward to deploy before the birthday.

## 3. Non-goals for the first release

- User accounts for every guest.
- Public social network or public comments feed.
- Complex content-management dashboard.
- AI-generated captions or biographies.
- Full 3D game environment.
- Unmoderated public image uploads.
- Analytics requiring invasive tracking.
- A custom backend server if Supabase meets the requirements.

## 4. Information architecture and routes

Use one React application with separate routes. Suggested deployment routes:

| Route | Access | Purpose |
|---|---|---|
| `/her` | Owner-only | Surprise and personal experience |
| `/her/gallery` | Owner-only | 3D photo globe and carousel |
| `/her/story` | Owner-only | Curated story/milestone sections, if content is supplied |
| `/her/wishes` | Owner-only | Live wishes and complete archive |
| `/wish` | Public | Guest wish submission |
| `/` | Public | Minimal branded entry/redirect or tasteful landing page |

Use a secure owner access mechanism. A secret-looking route is not authentication. Prefer Supabase Auth magic link/password for the owner, or a carefully implemented server-side one-time access flow. Never store a reusable owner password in frontend source code or local storage.

If a simple private link is used for the first release, it must contain a high-entropy token validated server-side or through a secure Edge Function; do not rely on obscurity alone.

## 5. Owner experience: first visit

### Desired sequence

1. Show a calm, full-screen introduction with soft gradient atmosphere.
2. Reveal a short line such as: “Someone made a little corner of the internet just for you.”
3. Present one clear action: “Open your surprise”.
4. On interaction, transition into the birthday reveal. Use subtle particles/light, refined typography and an intentional visual pause.
5. Reveal the home experience with a clear navigation system.
6. Offer a visible way to skip or replay the intro. Do not force a long animation on repeat visits.

### Requirements

- First-visit state must be deliberate and tested.
- Intro must not block access to content for too long.
- Respect `prefers-reduced-motion`.
- No autoplay audio. Audio, if included, begins only after an explicit user action.
- Handle refresh and direct route navigation correctly.
- Avoid making the whole site dependent on a single animation finishing.

## 6. Gallery: signature 3D experience

### Stage A — photo globe

The first gallery view is a spherical globe constructed from her photographs.

Visual requirements:
- A clearly spherical silhouette, not a flat circular collage.
- The globe surface is made exclusively from her photographs. Do not show a solid sphere, wireframe, grid, latitude/longitude lines or a coloured orb behind the images.
- Photo tiles are distributed evenly over the sphere using a consistent spherical point distribution (for example, Fibonacci sphere sampling) to avoid bands or clustering.
- The image tiles themselves define the complete visible globe surface and silhouette. Avoid obvious holes, clumps, jagged edges or polygonal appearance.
- Each tile follows the globe's curvature/orientation and has a subtle spatial offset.
- Images are intentionally slightly blurred/softened at this stage, but remain recognizably photographs. Do not turn the globe into an indistinct blur.
- Use an art-directed cream/blush/lavender environment, delicate ambient light, subtle outer halo and soft shadows. No sci-fi HUD or excessive particles.
- Globe rotates slowly and gently by default. Avoid fast spinning.
- Pointer movement may create slight parallax/tilt on desktop.
- Provide an explicit “Explore the memories” affordance and make the globe itself clickable/tappable.
- Provide a visible hint that it is interactive.

### Stage B — burst/reveal transition

On click/tap:
1. Briefly brighten or glow the globe.
2. Pause/reduce rotation.
3. Animate photo tiles separating from the sphere along controlled outward vectors.
4. A small selection of images travels slightly toward the camera; the rest move into a composed spatial arrangement.
5. Blur reduces and images become sharp as they reach their destination.
6. The composition resolves into the circular carousel.

This is an elegant controlled dispersal, not a violent explosion. Each photo tile should travel smoothly from its globe position toward its corresponding carousel position, preserving visual continuity rather than cutting to a separate carousel. Avoid random chaotic movement, excessive particles, flashing or sudden camera shakes. The transition should be interruptible or skippable if needed and should not trap keyboard or touch users.

### Stage C — circular 3D photo carousel

- Arrange photographs around a horizontal circular ring/cylinder in 3D space.
- Use perspective and depth so adjacent cards recede naturally.
- The carousel stage/background and photo frames should have a refined frosted-glass appearance: translucent surfaces, backdrop blur, subtle edge highlights and soft shadows.
- Keep the photograph itself crisp and unobscured; glass treatment belongs on the frame, backing plate and surrounding stage, not as a heavy overlay on the image.
- Selected photo moves toward the viewer, increases in scale and becomes fully sharp.
- Neighbouring photos remain visible and slightly smaller/softer.
- Support drag, swipe, arrow controls and keyboard navigation.
- Add clear previous/next controls and a position indicator (e.g. 3 of 18).
- Clicking/tapping a photo opens a focused enlarged view with optional caption/date.
- Provide close action, Escape key support, focus management and touch-friendly controls.
- Do not rely on hover to reveal essential functionality.
- Do not invent captions or dates. Omit missing metadata gracefully.

### Stage D — fallback and performance

- If WebGL is unavailable or initialization fails, show an attractive 2D photo collage/carousel with equivalent content and controls.
- Provide a reduced-motion mode: static globe or simple carousel, no burst animation.
- Lazy-load photos not currently visible.
- Use responsive image variants and compressed WebP/AVIF where supported.
- Avoid loading every full-resolution image as a GPU texture at once.
- Dispose of Three.js textures, geometries and materials when no longer used.
- Keep a capped pixel ratio on high-DPI devices.
- Test on a mid-range mobile device, not only a developer laptop.

## 7. Her home experience

The home experience should feel like a continuation of the gallery's world.

Potential sections:
- Hero: her name, birthday message and one carefully chosen portrait.
- A short “Her universe” introduction using only supplied content.
- A preview/entry point to the 3D gallery.
- A live wishes preview showing the newest approved wish.
- Navigation to all wishes.
- A personal letter section, only if the creator supplies the text.

Do not fill the page with generic birthday slogans, stock illustrations or invented memories.

## 8. Guest wish experience

### Flow

1. Guest opens `/wish`.
2. A small, elegant birthday introduction appears.
3. Guest enters display name and message.
4. Optional photo attachment is shown only if upload moderation and storage policies are ready.
5. Guest submits.
6. Show a clear success confirmation and thank-you animation.
7. The new wish is stored with `pending` status or `approved` status according to the chosen moderation mode.

### Form requirements

- Name: required, sensible length limit.
- Message: required, minimum and maximum length.
- Trim whitespace and validate on client and server.
- Prevent duplicate rapid submissions and show loading state.
- Show field-level errors and accessible labels.
- Rate-limit submissions.
- Do not accept arbitrary HTML. Render messages as plain text, safely escaped.
- Consider a honeypot and/or CAPTCHA if spam becomes an issue.
- If guest image upload is enabled, validate MIME type, file size and dimensions; do not trust the filename or client-provided content type.

### Moderation decision

Recommended first release: **moderation enabled**. Guests can submit, but wishes appear only after approval. If this is too much work for the deadline, disable guest photo uploads and use a simple owner review/approval path. Do not expose unmoderated content directly on a private owner page without understanding the risk.

## 9. Live wishes experience

- Subscribe to approved wish inserts/updates using Supabase Realtime.
- New wishes should appear without page refresh, typically within a few seconds under normal network conditions.
- Show one wish at a time in an elegant presentation with smooth crossfade/slide transitions.
- Do not change the active wish abruptly while the owner is reading it.
- Provide pause/resume and manual previous/next controls.
- If a new wish arrives while rotation is paused, show a subtle “new wish” indicator.
- Keep a complete archive with pagination or incremental loading.
- Search/filter by sender name if useful.
- Sort newest first in the archive.
- Reconnect gracefully after network loss and perform a catch-up fetch.
- Do not claim a wish is live until the database insert succeeds.

## 10. Content and privacy

- Only use photographs approved for this public website.
- Explain that public guest-submitted images may be visible to the owner and may be publicly accessible depending on storage policy.
- Prefer owner-uploaded gallery photos stored in a private bucket with short-lived signed URLs if the owner area is genuinely private.
- Keep public guest form access separate from owner data access.
- Do not expose private letter, gallery originals or owner controls through public APIs.
- Never expose Supabase service-role key in browser code.
- Do not put sensitive personal information in public metadata, filenames or URLs.
- Include a way to remove an inappropriate wish (owner-only).
- Establish a backup/export plan for wishes before launch.

## 11. Visual and interaction requirements

- Dreamy light palette: cream, blush, lavender and restrained soft gradients.
- Refined typography with readable body text.
- Consistent spacing, border radii, shadows and image treatment.
- Cinematic intro, smooth route changes, restrained hover/tap feedback.
- No animation for animation's sake.
- Use skeleton/loading states that match the design.
- Provide empty, error, offline and success states.
- Mobile layout must be intentionally designed, not just desktop squeezed down.

See `DESIGN_GUIDELINES.md` for the detailed design system.

## 12. Technical requirements

See `TECHNICAL_ARCHITECTURE.md` and `DATABASE_SCHEMA.md`.

Core stack:
- React + TypeScript + Vite
- React Router
- Supabase
- Vercel
- React Three Fiber / Three.js / Drei for the 3D gallery
- Motion for React for UI motion

## 13. Definition of done

The first release is ready when:

### Experience
- Owner can open her private link and complete the surprise flow.
- Gallery initially displays a photo globe with intentionally softened images.
- Clicking/tapping the globe triggers a smooth dispersal and resolves into a circular 3D carousel.
- Individual photos can be selected and viewed clearly.
- Gallery has a usable fallback if WebGL is unavailable.
- All primary navigation works on desktop and mobile.

### Wishes
- Guest can submit a valid wish.
- Invalid submissions show clear errors.
- Successful submissions persist in Supabase.
- Approved new wishes appear on the owner's page without refresh.
- Owner can browse the full archive.
- Rotation can be paused and manually controlled.
- Owner can remove inappropriate content.

### Security
- Public guests cannot access owner-only routes/data/actions.
- No service-role key is present in frontend assets.
- Database RLS policies are enabled and tested.
- Rate limiting or anti-spam measures are in place.
- Public/private image storage behaviour is understood and documented.

### Quality
- No critical console errors.
- No broken images.
- Responsive at common phone, tablet and desktop widths.
- Keyboard navigation works for controls and dialogs.
- Reduced-motion preference is respected.
- Loading, empty, error and offline states are handled.
- Performance is tested on a mid-range mobile device.

## 14. Cursor working agreement

Cursor must:
1. Read all project documentation before implementation.
2. Inspect the current repository before changing files.
3. Present a phase plan and list assumptions before major implementation.
4. Implement only the requested phase.
5. Avoid replacing working code or changing architecture without explaining why.
6. Avoid adding dependencies without a clear reason.
7. Keep components small and typed; avoid `any`.
8. Never hardcode secrets.
9. Add tests for important validation and state logic.
10. Run typecheck, lint and build after meaningful changes.
11. Report files changed, commands run, results and remaining risks.
12. Ask for missing personal content instead of inventing it.

## 15. First Cursor prompt

> Read `README.md`, `PROJECT_PLAN.md`, `DESIGN_GUIDELINES.md`, `TECHNICAL_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `IMPLEMENTATION_CHECKLIST.md` and `.cursor/rules/project.mdc`.
>
> Do not write application code yet. Inspect the repository and produce:
> 1. A concise understanding of the product.
> 2. Proposed folder/component structure.
> 3. Dependency list with reasons.
> 4. Supabase setup requirements.
> 5. Risks and unknowns, especially 3D globe performance and owner access.
> 6. A phase-by-phase implementation plan.
>
> Flag any contradictions or missing decisions. Wait for approval before implementing Phase 1.
