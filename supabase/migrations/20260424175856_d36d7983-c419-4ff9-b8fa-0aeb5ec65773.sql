-- Schema groundwork for the AI profile + match-ranking feature.

-- 1. profile_version column + auto-increment trigger
alter table public.profiles
  add column if not exists profile_version integer not null default 0;

create or replace function public.bump_profile_version()
returns trigger
language plpgsql
set search_path = public
as $$
begin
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

-- 2. match_summaries cache table
create table if not exists public.match_summaries (
  id uuid default gen_random_uuid() primary key,
  viewer_user_id uuid not null,
  target_user_id uuid not null,
  event_id uuid not null references public.events(id) on delete cascade,
  viewer_profile_version integer not null,
  target_profile_version integer not null,
  summary_text text,
  match_score integer,
  computed_at timestamptz not null default now(),
  expires_at timestamptz default (now() + interval '7 days'),
  unique (
    viewer_user_id,
    target_user_id,
    event_id,
    viewer_profile_version,
    target_profile_version
  )
);

alter table public.match_summaries enable row level security;

create policy "Viewer can read own match summaries"
  on public.match_summaries for select
  using (auth.uid() = viewer_user_id);

create policy "Viewer can insert own match summaries"
  on public.match_summaries for insert
  with check (auth.uid() = viewer_user_id);

create index if not exists idx_match_summaries_cache_key
  on public.match_summaries (viewer_user_id, target_user_id, event_id);

create index if not exists idx_match_summaries_expires
  on public.match_summaries (expires_at)
  where expires_at is not null;