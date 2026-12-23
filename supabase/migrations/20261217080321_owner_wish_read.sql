-- Owner magic-link sign-in can read wishes.
-- Authorization uses app_metadata.role, which only the dashboard or service role can set.
-- user_metadata is intentionally ignored because the signed-in user can edit it.
-- Guests stay revoked. Authenticated users who are not the owner match no rows.

grant select on table public.wishes to authenticated;

drop policy if exists wishes_owner_read on public.wishes;

create policy wishes_owner_read
  on public.wishes
  for select
  to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner'
  );

alter table public.wishes force row level security;
