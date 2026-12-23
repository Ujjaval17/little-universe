# A Little Universe of You

Cursor-ready project documentation for a personalized birthday website.

## Product vision

Build a polished, immersive digital birthday experience dedicated entirely to the birthday girl. It should feel like a carefully art-directed interactive world, not a generic birthday template.

The visual direction is **dreamy light**: cream, blush, lavender, soft gradients, delicate lighting, refined typography, subtle textures and generous negative space.

The signature experience is an **immersive 3D photo globe**:
1. Visitors first see a slowly rotating sphere made from her photographs. The photos are intentionally slightly blurred/softened at this stage.
2. Clicking/tapping the globe triggers a controlled burst: photo tiles detach and travel outward, a few move toward the camera, and the individual images resolve into sharp focus.
3. The photos arrange into a circular 3D carousel with perspective and depth. The selected photo moves forward; adjacent photos remain visible around the ring.
4. Selecting a photo opens an elegant enlarged view with its caption and optional date.

The overall motion language is cinematic for the first reveal, smooth for navigation, and restrained for everyday interactions.

## Documentation map

- `PROJECT_PLAN.md` — product requirements, routes, UX flows, acceptance criteria and implementation phases.
- `DESIGN_GUIDELINES.md` — visual system, layouts, motion language, accessibility and responsive behaviour.
- `TECHNICAL_ARCHITECTURE.md` — stack, component structure, 3D implementation approach, hosting and runtime behaviour.
- `DATABASE_SCHEMA.md` — Supabase schema, access model, realtime and storage policies.
- `IMPLEMENTATION_CHECKLIST.md` — sequenced tasks and definition of done.
- `.cursor/rules/project.mdc` — persistent Cursor project instructions.

## Recommended stack

- React + TypeScript + Vite
- React Router
- Supabase: PostgreSQL, Realtime and Storage
- Vercel: frontend hosting and deployment
- Three.js + React Three Fiber + Drei: 3D globe and carousel
- Motion for React: interface and route transitions
- CSS Modules or SCSS for styling; do not add a UI component library unless explicitly approved.

## How to use with Cursor

1. Create a new Git repository and add this documentation package at its root.
2. Open the repository in Cursor.
3. Read `PROJECT_PLAN.md`, `DESIGN_GUIDELINES.md`, `TECHNICAL_ARCHITECTURE.md` and `DATABASE_SCHEMA.md`.
4. Ask Cursor to inspect the documents and propose a concise implementation plan before writing code.
5. Implement one phase at a time using `IMPLEMENTATION_CHECKLIST.md`.
6. Review the visual result and test acceptance criteria after every phase. Do not ask Cursor to generate the entire application in one prompt.

## Project placeholders to fill

- Birthday person's display name
- Birthday date and timezone
- Approved photographs and captions
- Personal letter
- Public guest link slug
- Owner access method
- Optional background audio (only if licensed or user-provided)

## Important product constraints

- The site is dedicated to her. Do not make the story about the website creator or shared memories unless specifically supplied as her own story context.
- Do not invent biographical facts, dates, captions, relationships or messages.
- Do not expose owner-only content or owner controls to public guests.
- Never put Supabase service-role keys or other secrets in frontend code.
- Treat the 3D globe as the gallery's signature interaction, but provide a graceful non-WebGL fallback.
- Avoid excessive animation, forced audio, flashing effects, and scroll hijacking.
