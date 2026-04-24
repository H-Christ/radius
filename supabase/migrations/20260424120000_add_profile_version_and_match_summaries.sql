-- Schema groundwork for the AI profile + match-ranking feature (design in
-- CLAUDE.local.md under "Profile Creation Flow — Complete Design Summary").
--
-- Two concerns, landed together because they're used together at runtime:
--   1. `profiles.profile_version` — monotonically increasing int, bumped by
--      a BEFORE UPDATE trigger whenever the row actually changes. Used as
--      part of the cache key for match_summaries so a profile edit by
--      either the viewer OR the target invalidates cached AI rankings
--      between them automatically.
--   2. `match_summaries` — cache table for per-pair, per-event AI-generated
--      match summaries. One-sided visibility (viewer reads their own, target
--      never sees). Rows are effectively immutable cache entries with a
--      default 7-day TTL; cleanup job (not yet written) will delete where
--      expires_at < now().
--
-- No application code consumes either of these yet — this migration is
-- prep for the profile feature work starting 2026-04-27. Safe to deploy
-- ahead of the code since both are additive (new column, new table).

-- ---------------------------------------------------------------------------
-- 1. profile_version column + auto-increment trigger
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists profile_version integer not null default 0;

-- Bump profile_version on any substantive update to profiles. BEFORE UPDATE
-- so the new value is included in the single write that the caller issues.
create or replace function public.bump_profile_version()
returns trigger
language plpgsql
as $$
begin
  -- OLD IS DISTINCT FROM NEW is true when any column differs, which means
  -- we bump on every real update. Updating only updated_at will also bump,
  -- which is intentional — any change worth writing is worth invalidating
  -- cached summaries for. If this proves too aggressive later, narrow to
  -- specific content columns (display_name, short_bio, interests, intent,
  -- photo_url, etc.).
  if (old is distinct from new) then
    new.profile_version := coalesce(old.profile_version, 0) + 1;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_bump_profile_version on public.profiles;

create trigger trg_bump_profile_version
  before update on public.profiles
  for each row
  execute function public.bump_profile_version();

-- ---------------------------------------------------------------------------
-- 2. match_summaries cache table
-- ---------------------------------------------------------------------------

create table if not exists public.match_summaries (
  id uuid default gen_random_uuid() primary key,

  -- Cache key: (viewer, target, event, viewer_version, target_version).
  -- When either profile's version bumps, the next read misses and a fresh
  -- row is inserted; old rows become unreachable and expire via TTL.
  viewer_user_id uuid not null,
  target_user_id uuid not null,
  event_id uuid not null references public.events(id) on delete cascade,
  viewer_profile_version integer not null,
  target_profile_version integer not null,

  -- AI output (edge function will populate these — shape matches the
  -- proposed JSON structure in the design notes).
  summary_text text,
  match_score integer,

  computed_at timestamptz not null default now(),
  -- Default 7-day TTL so forgotten rows don't accumulate forever.
  -- Cleanup job: delete from match_summaries where expires_at < now().
  expires_at timestamptz default (now() + interval '7 days'),

  unique (
    viewer_user_id,
    target_user_id,
    event_id,
    viewer_profile_version,
    target_profile_version
  )
);

-- Enable RLS. One-sided visibility per founder PDF: only the viewer sees
-- their own summaries. The target is never notified and cannot query.
alter table public.match_summaries enable row level security;

-- Viewer can read their own summaries.
create policy "Viewer can read own match summaries"
  on public.match_summaries for select
  using (auth.uid() = viewer_user_id);

-- Viewer can insert their own summaries. Edge function that populates
-- these may run with service role (bypasses RLS) OR with the user's JWT
-- (this policy applies). Supporting both keeps implementation flexibility.
create policy "Viewer can insert own match summaries"
  on public.match_summaries for insert
  with check (auth.uid() = viewer_user_id);

-- No UPDATE or DELETE policies. Rows are immutable cache entries; deletion
-- is handled by a service-role cleanup job, not by end users.

-- Index supporting the common read path (cache lookup by viewer+target+event,
-- with version columns checked in the WHERE or in application code).
create index if not exists idx_match_summaries_cache_key
  on public.match_summaries (viewer_user_id, target_user_id, event_id);

-- Partial index for the TTL cleanup job — only scans rows that actually
-- have an expiry set.
create index if not exists idx_match_summaries_expires
  on public.match_summaries (expires_at)
  where expires_at is not null;
