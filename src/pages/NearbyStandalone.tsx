import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileButton } from "@/components/ui/MobileButton";
import { Chip } from "@/components/ui/Chip";
import { Users, MapPin, Calendar, Radio, ArrowLeft, Shield, Radar, Bluetooth, BluetoothOff, Wifi } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ViewToggle } from "@/components/nearby/ViewToggle";
import { NearbyRadar } from "@/components/nearby/NearbyRadar";
import { RadarFilters, RADAR_FILTERS } from "@/components/nearby/RadarFilters";
import { RadiusToggleButton } from "@/components/nearby/RadiusToggleButton";
import { getSimulatedNearbyParticipants } from "@/data/simulatedNearby";
import { PeopleAroundYou } from "@/components/nearby/PeopleAroundYou";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { useBluetoothProximity } from "@/hooks/use-bluetooth-proximity";
import { useConnectionScores } from "@/hooks/use-connection-scores";
import { ConnectivityScale } from "@/components/nearby/ConnectivityScale";
import { useSavedContacts } from "@/hooks/use-saved-contacts";
import { AnimatePresence, motion } from "framer-motion";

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

  // BLE proximity hook — only active in live mode when radius is on
  const ble = useBluetoothProximity(
    !isDemoMode && radiusOn,
    activeEventId,
    currentUserId,
  );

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
  useEffect(() => {
    if (isDemoMode || !radiusOn) return;

    const fetchLive = async () => {
      const participants = await ble.fetchNearbyFromBackend();
      setLiveNearby(participants);
    };

    fetchLive();
    const interval = setInterval(fetchLive, 10000);
    return () => clearInterval(interval);
  }, [isDemoMode, radiusOn, ble.fetchNearbyFromBackend]);

  // Trigger initial BLE scan when going live
  useEffect(() => {
    if (!isDemoMode && radiusOn && ble.isSupported) {
      // Show toast about BLE
      toast.info("Bluetooth proximity active — scanning for nearby Radius users", {
        duration: 3000,
        icon: <Bluetooth className="w-4 h-4" />,
      });
    }
  }, [isDemoMode, radiusOn, ble.isSupported]);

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
              <div className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${
                ble.isSupported 
                  ? "text-primary bg-primary/10" 
                  : "text-muted-foreground bg-muted"
              }`}>
                {ble.isSupported ? (
                  <Bluetooth className="w-3 h-3" />
                ) : (
                  <BluetoothOff className="w-3 h-3" />
                )}
                <span>{ble.isSupported ? "BLE" : "No BLE"}</span>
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

          {/* Live mode: BLE scan button */}
          {!isDemoMode && radiusOn && ble.isSupported && (
            <div className="flex justify-center">
              <MobileButton
                variant="outline"
                size="sm"
                onClick={() => ble.performScan()}
                className="text-xs"
              >
                <Bluetooth className="w-3.5 h-3.5 mr-1.5" />
                {ble.isScanning ? "Scanning..." : "Scan for Nearby"}
              </MobileButton>
            </div>
          )}

          {/* BLE not supported warning in live mode */}
          {!isDemoMode && radiusOn && !ble.isSupported && (
            <div className="bg-warning/10 border border-warning/20 rounded-lg px-3 py-2 text-center">
              <p className="text-xs text-warning font-medium">
                <Wifi className="w-3 h-3 inline mr-1" />
                Bluetooth not available — using server-based proximity
              </p>
            </div>
          )}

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
