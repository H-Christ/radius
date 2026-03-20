
-- Venue zones for heat map tracking
CREATE TABLE public.venue_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  zone_name text NOT NULL,
  zone_label text,
  zone_color text DEFAULT '#3b82f6',
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.venue_zones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hosts can manage venue zones"
  ON public.venue_zones FOR ALL TO authenticated
  USING (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()))
  WITH CHECK (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()));

CREATE POLICY "Participants can view venue zones"
  ON public.venue_zones FOR SELECT TO authenticated
  USING (event_id IN (
    SELECT event_id FROM event_participants WHERE user_id = auth.uid()
  ));

-- Proximity encounters: BLE-detected proximity events with zone tagging
CREATE TABLE public.proximity_encounters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_a_id uuid NOT NULL,
  user_b_id uuid NOT NULL,
  zone_id uuid REFERENCES public.venue_zones(id) ON DELETE SET NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  rssi_avg integer,
  distance_estimate_m numeric(4,2),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.proximity_encounters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hosts can view proximity encounters"
  ON public.proximity_encounters FOR SELECT TO authenticated
  USING (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()));

CREATE POLICY "System can insert proximity encounters"
  ON public.proximity_encounters FOR INSERT TO authenticated
  WITH CHECK (event_id IN (
    SELECT event_id FROM event_participants WHERE user_id = auth.uid()
  ));

CREATE INDEX idx_proximity_encounters_event ON public.proximity_encounters(event_id);
CREATE INDEX idx_proximity_encounters_time ON public.proximity_encounters(event_id, started_at);

-- Match recommendations: ML-generated match suggestions with Spark Score
CREATE TABLE public.match_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  source_user_id uuid NOT NULL,
  target_user_id uuid NOT NULL,
  spark_score integer NOT NULL DEFAULT 0,
  recommended_at timestamptz NOT NULL DEFAULT now(),
  viewed_at timestamptz,
  acted_on_at timestamptz,
  outcome text, -- 'connected', 'dismissed', 'expired'
  match_reasons jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.match_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hosts can view match recommendations"
  ON public.match_recommendations FOR SELECT TO authenticated
  USING (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()));

CREATE POLICY "Users can view their own recommendations"
  ON public.match_recommendations FOR SELECT TO authenticated
  USING (source_user_id = auth.uid() OR target_user_id = auth.uid());

CREATE POLICY "System can insert match recommendations"
  ON public.match_recommendations FOR INSERT TO authenticated
  WITH CHECK (event_id IN (
    SELECT event_id FROM event_participants WHERE user_id = auth.uid()
  ));

CREATE INDEX idx_match_recommendations_event ON public.match_recommendations(event_id);
CREATE INDEX idx_match_recommendations_score ON public.match_recommendations(event_id, spark_score);

-- RPC: Connection Velocity metrics
CREATE OR REPLACE FUNCTION public.get_connection_velocity(p_event_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
  event_start timestamptz;
  event_end timestamptz;
BEGIN
  -- Verify host access
  IF NOT EXISTS (SELECT 1 FROM events WHERE id = p_event_id AND host_id = auth.uid()) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT date, COALESCE(end_date, date + interval '8 hours')
  INTO event_start, event_end
  FROM events WHERE id = p_event_id;

  SELECT jsonb_build_object(
    'median_seconds', COALESCE((
      SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY
        EXTRACT(EPOCH FROM (cl.created_at - mr.recommended_at))
      )
      FROM match_recommendations mr
      INNER JOIN consent_ledger cl ON cl.user_id = mr.source_user_id
        AND cl.target_user_id = mr.target_user_id
        AND cl.consent_type = 'CONNECTION_REQUEST'
        AND cl.status = 'GRANTED'
      INNER JOIN event_participants ep ON ep.id = cl.participant_id
      WHERE mr.event_id = p_event_id
        AND ep.event_id = p_event_id
        AND mr.outcome = 'connected'
    ), 0),
    'avg_seconds', COALESCE((
      SELECT AVG(EXTRACT(EPOCH FROM (cl.created_at - mr.recommended_at)))
      FROM match_recommendations mr
      INNER JOIN consent_ledger cl ON cl.user_id = mr.source_user_id
        AND cl.target_user_id = mr.target_user_id
        AND cl.consent_type = 'CONNECTION_REQUEST'
        AND cl.status = 'GRANTED'
      INNER JOIN event_participants ep ON ep.id = cl.participant_id
      WHERE mr.event_id = p_event_id
        AND ep.event_id = p_event_id
        AND mr.outcome = 'connected'
    ), 0),
    'total_connections', (
      SELECT COUNT(*)
      FROM consent_ledger cl
      INNER JOIN event_participants ep ON ep.id = cl.participant_id
      WHERE ep.event_id = p_event_id
        AND cl.consent_type = 'CONNECTION_REQUEST'
        AND cl.status = 'GRANTED'
    ),
    'connections_per_hour', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'hour', hour_bucket,
        'count', cnt
      ) ORDER BY hour_bucket)
      FROM (
        SELECT date_trunc('hour', cl.created_at) AS hour_bucket, COUNT(*) AS cnt
        FROM consent_ledger cl
        INNER JOIN event_participants ep ON ep.id = cl.participant_id
        WHERE ep.event_id = p_event_id
          AND cl.consent_type = 'CONNECTION_REQUEST'
          AND cl.status = 'GRANTED'
        GROUP BY date_trunc('hour', cl.created_at)
      ) sub
    ), '[]'::jsonb),
    'event_start', event_start,
    'event_end', event_end
  ) INTO result;

  RETURN result;
END;
$$;

-- RPC: Proximity density / heat map data
CREATE OR REPLACE FUNCTION public.get_proximity_density(p_event_id uuid, p_interval_minutes integer DEFAULT 15)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM events WHERE id = p_event_id AND host_id = auth.uid()) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT COALESCE(jsonb_agg(zone_data), '[]'::jsonb) INTO result
  FROM (
    SELECT jsonb_build_object(
      'zone_id', vz.id,
      'zone_name', vz.zone_name,
      'zone_label', vz.zone_label,
      'zone_color', vz.zone_color,
      'total_encounters', COALESCE(SUM(1), 0),
      'total_duration_seconds', COALESCE(SUM(
        EXTRACT(EPOCH FROM (COALESCE(pe.ended_at, now()) - pe.started_at))
      ), 0),
      'time_series', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'bucket', bucket,
          'encounter_count', cnt,
          'duration_seconds', dur
        ) ORDER BY bucket)
        FROM (
          SELECT
            date_trunc('minute', pe2.started_at)
              - (EXTRACT(MINUTE FROM pe2.started_at)::integer % p_interval_minutes) * interval '1 minute'
              AS bucket,
            COUNT(*) AS cnt,
            SUM(EXTRACT(EPOCH FROM (COALESCE(pe2.ended_at, now()) - pe2.started_at))) AS dur
          FROM proximity_encounters pe2
          WHERE pe2.event_id = p_event_id AND pe2.zone_id = vz.id
          GROUP BY 1
        ) ts
      ), '[]'::jsonb)
    ) AS zone_data
    FROM venue_zones vz
    LEFT JOIN proximity_encounters pe ON pe.zone_id = vz.id AND pe.event_id = p_event_id
    WHERE vz.event_id = p_event_id
    GROUP BY vz.id, vz.zone_name, vz.zone_label, vz.zone_color
  ) sub;

  RETURN result;
END;
$$;

-- RPC: Spark Score Conversion Rate
CREATE OR REPLACE FUNCTION public.get_spark_conversion(p_event_id uuid, p_min_score integer DEFAULT 80)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM events WHERE id = p_event_id AND host_id = auth.uid()) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT jsonb_build_object(
    'total_high_score_recommendations', (
      SELECT COUNT(*) FROM match_recommendations
      WHERE event_id = p_event_id AND spark_score >= p_min_score
    ),
    'converted_connections', (
      SELECT COUNT(*) FROM match_recommendations
      WHERE event_id = p_event_id AND spark_score >= p_min_score AND outcome = 'connected'
    ),
    'conversion_rate', COALESCE(
      ROUND((
        (SELECT COUNT(*)::numeric FROM match_recommendations
         WHERE event_id = p_event_id AND spark_score >= p_min_score AND outcome = 'connected')
        /
        NULLIF((SELECT COUNT(*)::numeric FROM match_recommendations
                WHERE event_id = p_event_id AND spark_score >= p_min_score), 0)
      ) * 100, 1)
    , 0),
    'score_distribution', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'score_bucket', bucket,
        'total', total,
        'converted', converted,
        'rate', ROUND(converted::numeric / NULLIF(total, 0) * 100, 1)
      ) ORDER BY bucket)
      FROM (
        SELECT
          (spark_score / 10) * 10 AS bucket,
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE outcome = 'connected') AS converted
        FROM match_recommendations
        WHERE event_id = p_event_id AND spark_score >= p_min_score
        GROUP BY (spark_score / 10) * 10
      ) dist
    ), '[]'::jsonb),
    'avg_spark_score_connected', COALESCE((
      SELECT ROUND(AVG(spark_score)::numeric, 1)
      FROM match_recommendations
      WHERE event_id = p_event_id AND outcome = 'connected'
    ), 0),
    'avg_spark_score_all', COALESCE((
      SELECT ROUND(AVG(spark_score)::numeric, 1)
      FROM match_recommendations
      WHERE event_id = p_event_id AND spark_score >= p_min_score
    ), 0)
  ) INTO result;

  RETURN result;
END;
$$;
