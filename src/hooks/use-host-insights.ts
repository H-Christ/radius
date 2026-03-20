import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type VelocityData = {
  median_seconds: number;
  avg_seconds: number;
  total_connections: number;
  connections_per_hour: { hour: string; count: number }[];
  event_start: string;
  event_end: string;
};

type ZoneData = {
  zone_id: string;
  zone_name: string;
  zone_label: string | null;
  zone_color: string;
  total_encounters: number;
  total_duration_seconds: number;
  time_series: { bucket: string; encounter_count: number; duration_seconds: number }[];
};

type SparkConversionData = {
  total_high_score_recommendations: number;
  converted_connections: number;
  conversion_rate: number;
  score_distribution: { score_bucket: number; total: number; converted: number; rate: number }[];
  avg_spark_score_connected: number;
  avg_spark_score_all: number;
};

export function useHostInsights(eventId: string) {
  const [velocity, setVelocity] = useState<VelocityData | null>(null);
  const [density, setDensity] = useState<ZoneData[]>([]);
  const [sparkConversion, setSparkConversion] = useState<SparkConversionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [velRes, denRes, sparkRes] = await Promise.all([
        supabase.rpc("get_connection_velocity", { p_event_id: eventId }),
        supabase.rpc("get_proximity_density", { p_event_id: eventId, p_interval_minutes: 15 }),
        supabase.rpc("get_spark_conversion", { p_event_id: eventId, p_min_score: 80 }),
      ]);

      if (velRes.error) throw velRes.error;
      if (denRes.error) throw denRes.error;
      if (sparkRes.error) throw sparkRes.error;

      setVelocity(velRes.data as unknown as VelocityData);
      setDensity((denRes.data as unknown as ZoneData[]) || []);
      setSparkConversion(sparkRes.data as unknown as SparkConversionData);
    } catch (err: any) {
      setError(err.message);
      toast.error("Failed to load insights");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { velocity, density, sparkConversion, loading, error, refresh: fetchAll };
}
