# Database Schema and Security — Supabase

This is a starting schema. Review and test policies in a non-production Supabase project before launch.

## 1. Tables

### `wishes`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, generated |
| `sender_name` | `text` | Required, trimmed, length limited |
| `message` | `text` | Required, trimmed, length limited |
| `status` | `text` | `pending`, `approved`, `rejected` |
| `created_at` | `timestamptz` | Default `now()` |
| `approved_at` | `timestamptz` | Nullable |
| `attachment_path` | `text` | Nullable; storage path, not arbitrary URL |

Add a check constraint for allowed status values and sensible length constraints. Consider a generated or normalized search field only if needed.

### `gallery_photos`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `storage_path` | `text` | Private bucket object path |
| `thumbnail_path` | `text` | Optional optimized thumbnail |
| `alt_text` | `text` | Required meaningful description |
| `caption` | `text` | Optional |
| `taken_on` | `date` | Optional; only if known and approved |
| `sort_order` | `integer` | Curated ordering |
| `is_published` | `boolean` | Owner-controlled |
| `created_at` | `timestamptz` | Default `now()` |

### `site_content` (optional)

Use for a small number of editable content values such as display name, birthday message and letter. Do not store secrets here. If content is fixed, it can remain in typed application content files instead.

## 2. Storage buckets

Recommended:
- `gallery-private`: private bucket for personal gallery photos.
- `wish-attachments`: private bucket if guest attachments are enabled.

Prefer private buckets and short-lived signed URLs for owner-only photos. If the guest experience needs public images, use a separate bucket with only approved content. Understand that any publicly accessible image URL can be shared.

For the first release, it is reasonable to disable guest image attachments to reduce moderation and security work.

## 3. Access model

### Public guest
- Can submit a wish through a controlled Edge Function or tightly constrained insert policy.
- Cannot read all wishes.
- Cannot update/delete wishes.
- Cannot read gallery photos or private content.
- Cannot approve wishes.

### Owner
- Authenticated owner can read wishes.
- Owner can approve/reject/delete wishes.
- Owner can read gallery metadata and access private images.
- Owner can manage content if that feature is implemented.

### Realtime
- Only approved wishes should be broadcast to the owner experience.
- Realtime access must respect the same owner authorization model.
- Do not assume that hiding a frontend component protects its underlying data.

## 4. Security implementation notes

- Enable Row Level Security on every exposed table.
- Use explicit grants and policies; deny by default.
- Never use service-role key in frontend.
- Prefer an Edge Function for public wish creation to apply validation, rate limiting and CAPTCHA verification if required.
- Do not permit anonymous unrestricted `SELECT` on the wishes table.
- Do not allow anonymous users to set `status = approved`.
- Ensure owner authorization is verified server-side through Supabase Auth/JWT.
- Keep owner credentials out of the repository.
- Validate message length, sender name, attachment type and size.
- Render wish content as plain text; never inject HTML.
- Add a simple owner-only moderation/removal action.
- Test policies with both anonymous and authenticated clients before launch.

## 5. Realtime subscription

The owner page should:
1. Fetch the latest approved wishes.
2. Subscribe to approved wish changes.
3. Merge new events without duplicating existing records.
4. Show a subtle indicator if the owner has paused rotation.
5. Re-fetch after reconnect.

Avoid exposing private wish records to unauthenticated realtime clients.

## 6. Example migration outline

Cursor should create a timestamped SQL migration under `supabase/migrations/` that:
- Creates `wishes`.
- Creates `gallery_photos`.
- Adds constraints and indexes.
- Enables RLS.
- Adds owner policies based on the selected auth approach.
- Adds a safe wish-submission function/Edge Function if selected.
- Configures storage bucket policies.

Do not copy generic policies blindly. The final SQL must be specific to the chosen owner authentication design and tested in Supabase.
