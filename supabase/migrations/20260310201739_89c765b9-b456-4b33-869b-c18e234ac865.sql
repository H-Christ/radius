
CREATE OR REPLACE FUNCTION public.get_visible_profiles_for_event(p_event_id uuid)
RETURNS TABLE(
  participant_id uuid,
  user_id uuid,
  display_name text,
  first_name text,
  phonetic_name text,
  short_bio text,
  interests text[],
  photo_url text,
  intent text,
  relation_to_couple text,
  table_number text,
  last_proximity_at timestamptz,
  checked_in_at timestamptz,
  show_full_name boolean,
  show_bio boolean,
  show_interests boolean,
  show_photo boolean,
  show_relation boolean,
  show_table boolean,
  ghost_mode boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ep.id AS participant_id,
    ep.user_id,
    -- Always return display_name (at minimum first name is shown)
    p.display_name,
    p.first_name,
    -- Mask fields based on visibility_settings
    CASE WHEN COALESCE(vs.show_bio, true) THEN p.phonetic_name ELSE NULL END AS phonetic_name,
    CASE WHEN COALESCE(vs.show_bio, true) THEN p.short_bio ELSE NULL END AS short_bio,
    CASE WHEN COALESCE(vs.show_interests, true) THEN p.interests ELSE '{}'::text[] END AS interests,
    CASE WHEN COALESCE(vs.show_photo, true) THEN p.photo_url ELSE NULL END AS photo_url,
    p.intent,
    CASE WHEN COALESCE(vs.show_relation, true) THEN ep.relation_to_couple::text ELSE NULL END AS relation_to_couple,
    CASE WHEN COALESCE(vs.show_table, true) THEN ep.table_number ELSE NULL END AS table_number,
    ep.last_proximity_at,
    ep.checked_in_at,
    COALESCE(vs.show_full_name, true) AS show_full_name,
    COALESCE(vs.show_bio, true) AS show_bio,
    COALESCE(vs.show_interests, true) AS show_interests,
    COALESCE(vs.show_photo, true) AS show_photo,
    COALESCE(vs.show_relation, true) AS show_relation,
    COALESCE(vs.show_table, true) AS show_table,
    COALESCE(vs.ghost_mode, false) AS ghost_mode
  FROM event_participants ep
  INNER JOIN profiles p ON p.id = ep.user_id
  LEFT JOIN visibility_settings vs ON vs.participant_id = ep.id
  WHERE
    ep.event_id = p_event_id
    AND ep.checked_in_at IS NOT NULL
    AND ep.consent_granted_at IS NOT NULL
    AND ep.consent_revoked_at IS NULL
    AND COALESCE(vs.ghost_mode, false) = false
    AND ep.user_id != auth.uid()
    -- Verify caller is a valid participant
    AND EXISTS (
      SELECT 1 FROM event_participants viewer
      WHERE viewer.event_id = p_event_id
        AND viewer.user_id = auth.uid()
        AND viewer.checked_in_at IS NOT NULL
        AND viewer.consent_granted_at IS NOT NULL
        AND viewer.consent_revoked_at IS NULL
    )
$$;
