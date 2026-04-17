

import { AnimatePresence, motion } from 'framer-motion';
import {
	ArrowLeft,
	Bluetooth,
	BluetoothOff,
	Calendar,
	MapPin,
	Radar,
	Radio,
	Shield,
	Users,
	Wifi,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { MobileLayout } from '@/components/MobileLayout';
import { ConnectivityScale } from '@/components/nearby/ConnectivityScale';
import { NearbyRadar } from '@/components/nearby/NearbyRadar';
import { PeopleAroundYou } from '@/components/nearby/PeopleAroundYou';
import { RADAR_FILTERS, RadarFilters } from '@/components/nearby/RadarFilters';
import { RadiusToggleButton } from '@/components/nearby/RadiusToggleButton';
import { ViewToggle } from '@/components/nearby/ViewToggle';
import { Chip } from '@/components/ui/Chip';
import { MobileButton } from '@/components/ui/MobileButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { useDemoMode } from '@/contexts/DemoModeContext';
import { getSimulatedNearbyParticipants } from '@/data/simulatedNearby';
import { useConnectionScores } from '@/hooks/use-connection-scores';
import { useSavedContacts } from '@/hooks/use-saved-contacts';
import { useBleAdvertiser } from '@/hooks/useBleAdvertiser';
import { useNativeBLE } from '@/hooks/useNativeBLE';
import { supabase } from '@/integrations/supabase/client';

interface CheckedInEvent {
  id: string;
  name: string;
  venue: string | null;
  nearby_count: number;
}

export default function NearbyStandalone() {
  const navigate = useNavigate();
  const { isDemoMode } = useDemoMode();
  const [loading, setLoading] = useState(true);
  const [checkedInEvents, setCheckedInEvents] = useState<CheckedInEvent[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "radar">("list");
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());
  const [radiusOn, setRadiusOn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const [liveNearby, setLiveNearby] = useState<any[]>([]);
  const [activeEventId, setActiveEventId] = useState<string | undefined>();

  const handleRadiusToggle = useCallback(() => {
    setRadiusOn(prev => !prev);
  }, []);

  const { devices, isScanning, initialized, startScan, stopScan } = useNativeBLE();
  const { isAdvertising, startAdvertising, stopAdvertising } = useBleAdvertiser(currentUserId);


  // Simulated nearby people for demo mode
  const simulatedNearby = useMemo(() => getSimulatedNearbyParticipants(), []);

  // Choose data source based on mode
  const nearbyPeople = isDemoMode ? simulatedNearby : liveNearby;

  const filteredNearby = useMemo(() => {
    if (activeFilters.size === 0) return nearbyPeople;
    const matchInterests = new Set<string>();
    RADAR_FILTERS.forEach(f => {
      if (activeFilters.has(f.id)) f.matchInterests.forEach(i => matchInterests.add(i.toLowerCase()));
    });
    return nearbyPeople.filter(person => {
      const interests: string[] = person.profiles?.interests || [];
      return interests.some(i => matchInterests.has(i.toLowerCase()));
    });
  }, [nearbyPeople, activeFilters]);

  const connectionScores = useConnectionScores(filteredNearby);
  const { saveContact, isSaved, isSaving } = useSavedContacts(activeEventId);

  const toggleFilter = (filterId: string) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(filterId)) next.delete(filterId);
      else next.add(filterId);
      return next;
    });
  };

  // Fetch current user
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id);
    };
    getUser();
  }, []);

  // In live mode, periodically fetch nearby from backend
// Start/stop BLE when radius toggles
useEffect(() => {
  if (!isDemoMode && radiusOn) {
    startScan();
    if (currentUserId) {
      startAdvertising();
    }
  } else {
    stopScan();
    stopAdvertising();
  }
  return () => {
    stopScan();
    stopAdvertising();
  };
}, [isDemoMode, radiusOn, currentUserId, startScan, stopScan, startAdvertising, stopAdvertising]);

// In live mode, periodically fetch nearby from backend
useEffect(() => {
  if (isDemoMode || !radiusOn || !activeEventId) return;

  const fetchLive = async () => {
    try {
      const { data: visibleProfiles, error } = await supabase
        .rpc('get_visible_profiles_for_event', { p_event_id: activeEventId });

      if (error) throw error;

      const participants = (visibleProfiles || []).map((row: any) => {
        const bleDevice = [...devices.values()].find(
          (d) => d.userId === row.user_id
        );

        return {
          id: row.participant_id,
          user_id: row.user_id,
          relation_to_couple: row.relation_to_couple,
          table_number: row.table_number,
          last_proximity_at: row.last_proximity_at,
          checked_in_at: row.checked_in_at,
          distance: bleDevice ? Math.min(bleDevice.distance / 9.144, 1) : null,
          rssi: bleDevice?.rssi ?? null,
          bleDetected: !!bleDevice,
          profiles: {
            display_name: row.display_name,
            first_name: row.first_name,
            phonetic_name: row.phonetic_name,
            short_bio: row.short_bio,
            interests: row.interests,
            photo_url: row.photo_url,
            intent: row.intent,
            social_links: row.social_links,
          },
          visibility_settings: [{
            show_full_name: row.show_full_name,
            show_bio: row.show_bio,
            show_interests: row.show_interests,
            show_photo: row.show_photo,
            show_relation: row.show_relation,
            show_table: row.show_table,
            ghost_mode: row.ghost_mode,
          }],
        };
      });

      setLiveNearby(participants);
    } catch (error) {
      console.error("Failed to fetch nearby from backend:", error);
    }
  };

  fetchLive();
  const interval = setInterval(fetchLive, 10000);
  return () => clearInterval(interval);
}, [isDemoMode, radiusOn, activeEventId, devices]);


  useEffect(() => {
    fetchCheckedInEvents();
  }, []);

  const fetchCheckedInEvents = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }

      const { data: participants, error: participantsError } = await supabase
        .from("event_participants")
        .select(`
          event_id,
          events (
            id,
            name,
            venue
          )
        `)
        .eq("user_id", user.id)
        .not("checked_in_at", "is", null);

      if (participantsError) throw participantsError;

      if (participants && participants.length > 0) {
        const eventsWithCounts: CheckedInEvent[] = [];
        
        for (const p of participants) {
          const event = p.events as { id: string; name: string; venue: string | null } | null;
          if (!event) continue;
          
          // Set first checked-in event as active for BLE
          if (!activeEventId) setActiveEventId(event.id);

          const { count } = await supabase
            .from("event_participants")
            .select("*", { count: "exact", head: true })
            .eq("event_id", event.id)
            .not("checked_in_at", "is", null)
            .neq("user_id", user.id);

          eventsWithCounts.push({
            id: event.id,
            name: event.name,
            venue: event.venue,
            nearby_count: count || 0,
          });
        }

        setCheckedInEvents(eventsWithCounts);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-5 max-w-lg mx-auto">
        {/* Toggle + Subtitle Header */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/events")}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-muted active:scale-95 transition-transform touch-target flex-shrink-0"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div className="flex-1" />
            <div className="flex items-center gap-1.5 text-success text-xs font-semibold bg-white/90 border border-success/20 px-2.5 py-1 rounded-full shadow-sm">
              <Shield className="w-3 h-3" />
              <span>Protected</span>
            </div>
            {/* BLE Status Badge (live mode only) */}
            {!isDemoMode && radiusOn && (
              <div className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full text-primary bg-primary/10">
                <Bluetooth className="w-3 h-3" />
                <span>{isScanning ? "Scanning" : "BLE"}</span>
              </div>
            )}
          </div>

          {/* Radius Toggle — top-level, immediately clickable */}
          <RadiusToggleButton radiusOn={radiusOn} onToggle={handleRadiusToggle} />

          {/* Subtitle + scanning indicator */}
          <div className="flex items-center justify-center gap-2">
            <p className="text-sm text-foreground/70 drop-shadow-sm">
              Discover people around you
            </p>
            {radiusOn && (
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <span className="text-[10px] font-medium text-primary uppercase tracking-wider animate-pulse">
                  {isDemoMode ? "Simulating" : "Scanning"}
                </span>
              </div>
            )}
          </div>

          {/* View Toggle — same area */}
          <div className="flex justify-center">
            <ViewToggle view={viewMode} onViewChange={setViewMode} />
          </div>

          {/* Spark Score — horizontal, shown in radar mode */}
          {radiusOn && viewMode === "radar" && (
            <div className="flex justify-center">
              <ConnectivityScale />
            </div>
          )}
        </div>


        

        {/* Radar or List View */}
        <AnimatePresence mode="wait">
          {!radiusOn ? (
            <motion.div
              key="radius-off"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <MobileCard variant="default" className="text-center py-16">
                <Radio className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
                <h3 className="font-semibold text-lg mb-2 text-foreground">Your Radius is Off</h3>
                <p className="text-sm text-muted-foreground px-4">
                  Turn on your Radius to discover people around you and let them find you too.
                </p>
              </MobileCard>
            </motion.div>
          ) : viewMode === "radar" ? (
            <motion.div
              key="radar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="space-y-4">
                <RadarFilters activeFilters={activeFilters} onToggle={toggleFilter} />
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                      </span>
                      <span className="text-xs font-bold text-primary uppercase tracking-widest animate-pulse">
                        {isDemoMode ? "Demo Scan" : "Live Scan Active"}
                      </span>
                    </div>
                    <Chip variant="muted" size="sm">
                      {filteredNearby.length} Detected
                    </Chip>
                  </div>
                  <NearbyRadar
                    participants={filteredNearby}
                    connectionScores={connectionScores}
                    highlightBlipId={null}
                    onSaveContact={saveContact}
                    isSaved={isSaved}
                    isSaving={isSaving}
                    className="-mx-5 -mb-6"
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
            >
              <div className="space-y-6">
                {/* People Around You */}
                <PeopleAroundYou people={filteredNearby} radiusOn={radiusOn} />

                {/* See Who's at Your Events */}
                <div className="space-y-3">
                  <h2 className="text-sm font-semibold text-foreground/70 uppercase tracking-wider drop-shadow-sm">
                    See Who's at Your Events
                  </h2>

                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                    </div>
                  ) : checkedInEvents.length === 0 ? (
                    <MobileCard className="text-center py-8">
                      <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-semibold text-lg mb-2">No Active Check-ins</h3>
                      <p className="text-muted-foreground text-sm mb-4">
                        Check in to an event to see who's nearby
                      </p>
                      <MobileButton onClick={() => navigate("/events")}>
                        <Calendar className="w-4 h-4 mr-2" />
                        Browse Events
                      </MobileButton>
                    </MobileCard>
                  ) : (
                    <div className="space-y-3">
                      {checkedInEvents.map((event) => (
                        <MobileCard
                          key={event.id}
                          className="cursor-pointer active:scale-[0.98] transition-transform"
                          onClick={() => navigate(`/event/${event.id}/nearby`)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <h3 className="font-semibold">{event.name}</h3>
                              {event.venue && (
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {event.venue}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-primary">
                              <Users className="w-5 h-5" />
                              <span className="font-semibold">{event.nearby_count}</span>
                            </div>
                          </div>
                        </MobileCard>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MobileLayout>
  );
}
