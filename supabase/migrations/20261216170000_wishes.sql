-- Guest wishes.
-- Moderation is required: a new wish is always stored as pending.
-- Guest photo attachments are excluded.
-- Anonymous and authenticated clients have no table privileges.
-- Only the service role, used by the submit-wish edge function, may insert.
-- Owner read and moderation policies wait until the owner sign-in method is chosen.

create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  message text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  attachment_path text,
  constraint wishes_status_check check (status in ('pending', 'approved', 'rejected')),
  constraint wishes_sender_name_length check (char_length(sender_name) between 1 and 40),
  constraint wishes_message_length check (char_length(message) between 2 and 500)
);

create index wishes_status_created_at_idx
  on public.wishes (status, created_at desc);

alter table public.wishes enable row level security;

revoke all on table public.wishes from anon, authenticated;

create table public.wish_submit_log (
  id bigint generated always as identity primary key,
  rate_key text not null,
  created_at timestamptz not null default now()
);

create index wish_submit_log_key_created_idx
  on public.wish_submit_log (rate_key, created_at desc);

alter table public.wish_submit_log enable row level security;

revoke all on table public.wish_submit_log from anon, authenticated;

create function public.submit_wish(
  p_sender_name text,
  p_message text,
  p_rate_key text
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_name text;
  clean_message text;
  recent_count integer;
  new_id uuid;
begin
  if coalesce(auth.role(), '') is distinct from 'service_role' then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if p_rate_key is null or char_length(p_rate_key) < 16 or char_length(p_rate_key) > 128 then
    raise exception 'invalid_rate_key' using errcode = '22023';
  end if;

  clean_name := btrim(coalesce(p_sender_name, ''));
  clean_message := btrim(coalesce(p_message, ''));

  if char_length(clean_name) < 1 or char_length(clean_name) > 40 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;

  if char_length(clean_message) < 2 or char_length(clean_message) > 500 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;

  select count(*)
    into recent_count
  from public.wish_submit_log
  where rate_key = p_rate_key
    and created_at > now() - interval '10 minutes';

  if recent_count >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  insert into public.wishes (sender_name, message, status, attachment_path)
  values (clean_name, clean_message, 'pending', null)
  returning id into new_id;

  insert into public.wish_submit_log (rate_key)
  values (p_rate_key);

  return new_id;
end;
$$;

revoke all on function public.submit_wish(text, text, text) from public, anon, authenticated;

grant execute on function public.submit_wish(text, text, text) to service_role;
