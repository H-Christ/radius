-- Real-time location sharing for BLE radar directionality
create table if not exists participant_locations (
  id uuid default gen_random_uuid() primary key,
  event_id uuid not null references events(id) on delete cascade,
  user_id uuid not null,
  latitude double precision not null,
  longitude double precision not null,
  accuracy double precision,
  heading double precision,
  updated_at timestamptz default now(),
  unique(event_id, user_id)
);

-- Enable RLS
alter table participant_locations enable row level security;

-- Users can update their own location
create policy "Users can upsert own location"
  on participant_locations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can read locations for events they're checked into
create policy "Users can read locations for their events"
  on participant_locations for select
  using (
    exists (
      select 1 from event_participants
      where event_participants.event_id = participant_locations.event_id
      and event_participants.user_id = auth.uid()
      and event_participants.checked_in_at is not null
    )
  );

-- Index for fast lookups
create index idx_participant_locations_event 
  on participant_locations(event_id, updated_at desc);

-- Enable realtime
alter publication supabase_realtime add table participant_locations;