import { AnimatePresence, motion } from 'framer-motion';
import {
	ArrowLeft,
	Bluetooth,
	BluetoothOff,
	Bookmark,
	BookmarkCheck,
	ChevronDown,
	ChevronUp,
	FlaskConical,
	Radio,
	Shield,
	Sparkles,
	Square,
	Target,
	Timer,
	Users,
	Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { MobileLayout } from '@/components/MobileLayout';
import { ConnectivityScale } from '@/components/nearby/ConnectivityScale';
import { ExpandedProfileCard } from '@/components/nearby/ExpandedProfileCard';
import { NearbyOnboardingOverlay } from '@/components/nearby/NearbyOnboardingOverlay';
import { NearbyRadar } from '@/components/nearby/NearbyRadar';
import { RADAR_FILTERS, RadarFilters } from '@/components/nearby/RadarFilters';
import { RadiusToggleButton } from '@/components/nearby/RadiusToggleButton';
import { SharedIntentBanner } from '@/components/nearby/SharedIntentBanner';
import { SocialIcons } from '@/components/nearby/SocialIcons';
import { SparkConnectionSection } from '@/components/nearby/SparkConnectionSection';
import { ViewToggle } from '@/components/nearby/ViewToggle';
import { ProximityTimer } from '@/components/ProximityTimer';
import { Chip } from '@/components/ui/Chip';
import { MobileCard } from '@/components/ui/MobileCard';
import { useDemoMode } from '@/contexts/DemoModeContext';
import {
	getSimulatedNearbyParticipants,
	SIMULATED_PROFILES,
	TEST_EVENT,
} from '@/data/simulatedNearby';
import {
	hasSharedIntent,
	scoreToColor,
	useConnectionScores,
} from '@/hooks/use-connection-scores';
import { useProximity } from '@/hooks/use-proximity';
import { useSavedContacts } from '@/hooks/use-saved-contacts';
import { useBleAdvertiser } from '@/hooks/useBleAdvertiser';
import { useCompass } from '@/hooks/useCompass';
import { useDirectionResolver } from '@/hooks/useDirectionResolver';
import { useLocationSharing } from '@/hooks/useLocationSharing';
import { useNativeBLE } from '@/hooks/useNativeBLE';
import { useUwbRanging } from '@/hooks/useUwbRanging';
import { useWifiRtt } from '@/hooks/useWifiRtt';
import { supabase } from '@/integrations/supabase/client';
import { getUserFriendlyError } from '@/lib/errorHandler';
import { calculateGpsDistance } from '@/lib/geo';

export default function Nearby() {
  const { isDemoMode } = useDemoMode();
  const { eventId } = useParams();
  const [nearby, setNearby] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<any>(null);
  const [authorized, setAuthorized] = useState(false);
  const [currentParticipantId, setCurrentParticipantId] = useState<string | undefined>();
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const [isSimulatedData, setIsSimulatedData] = useState(false);
  const [radiusOn, setRadiusOn] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "radar">("list");
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());
  const [highlightBlipId, setHighlightBlipId] = useState<string | null>(null);
  const navigate = useNavigate();

  const toggleFilter = (filterId: string) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(filterId)) next.delete(filterId);
      else next.add(filterId);
      return next;
    });
  };

    // BLE proximity — only active in live mode when radius is on
const { devices, isScanning, initialized, startScan, stopScan } = useNativeBLE();

const { isAdvertising, startAdvertising, stopAdvertising } = useBleAdvertiser(currentUserId);
// UWB ranging — high-precision distance + direction
const { uwbSupported, uwbPeers, startPeerRanging, stopAllRanging } = useUwbRanging(currentUserId, radiusOn && !isDemoMode);
// WiFi RTT — supplementary indoor distance (Android only, 802.11mc APs)
const { supported: wifiRttSupported, accessPoints: rttAccessPoints } = useWifiRtt(radiusOn && !isDemoMode);
// GPS location sharing for directionality
const { location: myLocation, error: locationError } = useLocationSharing(eventId, currentUserId, radiusOn && !isDemoMode);

// Surface location-sharing failures to the user. Previously the hook swallowed
// upsert errors silently, so users looked stale on the radar with no feedback.
// Effect fires only when `locationError` changes, so a persistent error doesn't
// spam toasts every render.
useEffect(() => {
  if (locationError) {
    toast.error(`Location sharing paused — ${locationError}`);
  }
}, [locationError]);
// Pass UWB peer data to direction resolver as Tier 0
const uwbDirectionData = useMemo(() => {
  const map = new Map<string, { azimuth: number; distance: number; confidence: number; timestamp: number }>();
  uwbPeers.forEach((data, userId) => {
    map.set(userId, {
      azimuth: data.azimuth,
      distance: data.distance,
      confidence: data.confidence,
      timestamp: data.timestamp,
    });
  });
  return map;
}, [uwbPeers]);
const { getDirection, recordRssiObservation, peerLocations, offsetDeg, adjustOffset, resetOffset } = useDirectionResolver(eventId, myLocation, radiusOn && !isDemoMode, uwbDirectionData);
const { heading: compassHeading, headingRef, permissionGranted: compassPermission, requestPermission: requestCompassPermission } = useCompass();
const compassOnlineRef = useRef<number>(0); // REVERT NOTE: added 2026-04-12 for adaptive direction interval


const eventEnded = event?.status === 'wrapped' || event?.status === 'archived';

const filteredNearby = useMemo(() => {
  let result = nearby;
  if (activeFilters.size > 0) {
    const matchInterests = new Set<string>();
    RADAR_FILTERS.forEach(f => {
      if (activeFilters.has(f.id)) f.matchInterests.forEach(i => matchInterests.add(i.toLowerCase()));
    });
    result = result.filter(person => {
      const interests: string[] = person.profiles?.interests || [];
      return interests.some(i => matchInterests.has(i.toLowerCase()));
    });
  }
  return result;
}, [nearby, activeFilters]);




// Start/stop advertising alongside scanning
// Effect 1: Only handle scanning
useEffect(() => {
  if (!isDemoMode && radiusOn && !eventEnded && initialized) {
    startScan();
  }
  return () => {
    stopScan();
  };
}, [isDemoMode, radiusOn, eventEnded, initialized]);


// Effect 2: Only handle advertising
useEffect(() => {
  if (!isDemoMode && radiusOn && !eventEnded && currentUserId) {
    startAdvertising();
  }
  return () => {
    stopAdvertising();
  };
}, [isDemoMode, radiusOn, eventEnded, currentUserId]);

useEffect(() => {
  if (eventId) {
    checkAuthorizationAndFetch();
  } else {
    navigate('/events');
  }
}, [eventId]);



  // Maintain proximity status - pings every 30s while on this page
  useProximity(eventId, currentParticipantId);

  // Background connection scoring
  const connectionScores = useConnectionScores(filteredNearby);
  const { saveContact, isSaved, isSaving } = useSavedContacts(eventId);

  // Sort by Spark Score (highest first)
  const sortedNearby = useMemo(() => {
    return [...filteredNearby].sort((a, b) => {
      const scoreA = connectionScores.get(a.id)?.score ?? 0;
      const scoreB = connectionScores.get(b.id)?.score ?? 0;
      return scoreB - scoreA;
    });
  }, [filteredNearby, connectionScores]);

  const toggleExpand = (id: string) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
const fetchNearbyPeople = useCallback(async () => {
  // Route pattern `/event/:eventId/nearby` guarantees eventId is defined when
  // this component renders; the `!` assertions below encode that invariant.
  try {
    const eventResult = await supabase
      .from("events")
      .select("*")
      .eq("id", eventId!)
      .maybeSingle();

    if (eventResult.data) setEvent(eventResult.data);

    if (eventId === TEST_EVENT.id) {
      const simulatedData = getSimulatedNearbyParticipants();
      setNearby(simulatedData);
      setIsSimulatedData(true);
      setLoading(false);
      return;
    }

    const { data: visibleProfiles, error: rpcError } = await supabase
      .rpc('get_visible_profiles_for_event', { p_event_id: eventId! });

    if (rpcError) throw rpcError;

    const participantsWithProfiles = (visibleProfiles || []).filter((row: Record<string, unknown>) => row.user_id !== currentUserId).map((row: Record<string, unknown>) => {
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
        distance: (() => {
  // UWB distance is highest priority (cm-accurate)
  const uwbPeer = uwbPeers.get(row.user_id as string);
  if (uwbPeer && Date.now() - uwbPeer.timestamp < 2000) {
    return Math.min(uwbPeer.distance / 9.144, 1);
  }
  const bleDist = bleDevice ? Math.min(bleDevice.distance / 9.144, 1) : null;
  const peerLoc = peerLocations.get(row.user_id as string);
  // Only use GPS distance if the peer's location is fresh (< 15s old)
  const peerLocAge = peerLoc?.updated_at ? Date.now() - new Date(peerLoc.updated_at as string).getTime() : null;
  const peerLocFresh = peerLocAge !== null && peerLocAge < 15_000;
  if (myLocation && peerLoc && peerLocFresh) {
    const gpsDist = Math.min(
      calculateGpsDistance(
        myLocation.latitude, myLocation.longitude,
        peerLoc.latitude, peerLoc.longitude
      ) / 9.144, 1
    );
    // Both available: BLE better under ~5m (0.55 normalized), GPS better above
    if (bleDist != null) {
      return bleDist < 0.55 ? bleDist : gpsDist;
    }
    return gpsDist;
  }
  return bleDist;
})(),
bleDistance: (() => {
  // List view distance: UWB > BLE > null (falls back to blended `distance`)
  const uwbPeer = uwbPeers.get(row.user_id as string);
  if (uwbPeer && Date.now() - uwbPeer.timestamp < 2000) {
    return Math.min(uwbPeer.distance / 9.144, 1);
  }
  return bleDevice ? Math.min(bleDevice.distance / 9.144, 1) : null;
})(),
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

    setNearby(participantsWithProfiles);
    setIsSimulatedData(false);
  } catch (error) {
    if (eventId === TEST_EVENT.id) {
      const simulatedData = getSimulatedNearbyParticipants();
      setNearby(simulatedData);
      setIsSimulatedData(true);
    } else {
      toast.error(getUserFriendlyError(error));
    }
  } finally {
    setLoading(false);
  }
}, [eventId, devices, peerLocations, myLocation, uwbPeers, currentUserId]);

const checkAuthorizationAndFetch = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/auth');
      return;
    }

     setCurrentUserId(user.id); 

    const { data: participation, error: participationError } = await supabase
      .from('event_participants')
      .select('id, checked_in_at')
      .eq('event_id', eventId!)
      .eq('user_id', user.id)
      .maybeSingle();

    if (participationError) throw participationError;

    if (!participation) {
      toast.error('You must check in to this event first');
      navigate('/events');
      return;
    }

    if (!participation.checked_in_at) {
      toast.error('Please complete check-in to view nearby attendees');
      navigate(`/event/${eventId}/checkin`);
      return;
    }

    setCurrentParticipantId(participation.id);
    setAuthorized(true);
    await fetchNearbyPeople();
  } catch (error) {
    toast.error(getUserFriendlyError(error));
    navigate('/events');
  }
};


useEffect(() => {
  if (authorized && !isDemoMode && devices.size > 0) {
    fetchNearbyPeople();
  }
}, [devices.size, authorized, isDemoMode, fetchNearbyPeople]);

// Periodically re-fetch to pick up BLE distance changes and clear stale dots
useEffect(() => {
  if (!authorized || isDemoMode) return;
  const interval = setInterval(() => {
    fetchNearbyPeople();
  }, 3000);
  return () => clearInterval(interval);
}, [authorized, isDemoMode, fetchNearbyPeople]);

// Initiate UWB ranging with BLE-discovered peers that support UWB
useEffect(() => {
  if (!radiusOn || isDemoMode || !uwbSupported) return;
  devices.forEach((device) => {
    if (device.userId && device.uwbInfo?.supported) {
      startPeerRanging(device.userId, device.uwbInfo);
    }
  });
}, [radiusOn, isDemoMode, uwbSupported, devices, startPeerRanging]);

// Feed RSSI + compass data into direction resolver
// REVERT NOTE (2026-04-12): Changed interval from fixed 1000ms to adaptive —
// 300ms for first 5s after compass activates, then 1000ms. Also added immediate
// burst when compass first comes online. Revert by restoring fixed 1000ms setInterval
// and removing the compassOnlineRef / burst logic.
useEffect(() => {
  if (!radiusOn || isDemoMode) return;
  let logCount = 0;

  // Immediately feed observations if compass is already online (e.g., re-entry)
  const initialHeading = headingRef.current;
  if (initialHeading !== null && devices.size > 0) {
    if (!compassOnlineRef.current) {
      compassOnlineRef.current = Date.now();
      console.log(`[Direction] Compass online — immediate burst for ${devices.size} devices`);
    }
    devices.forEach((device) => {
      if (device.userId) {
        recordRssiObservation(device.userId, device.rssi, initialHeading);
      }
    });
  }

  // Adaptive interval: fast (300ms) for first 5s after compass comes online, then normal (1000ms)
  // If compass has been online for >5s already, start at normal speed
  const alreadyOnline = compassOnlineRef.current && Date.now() - compassOnlineRef.current > 5000;
  let currentIntervalMs = alreadyOnline ? 1000 : 300;
  let intervalId: ReturnType<typeof setInterval>;

  const tick = () => {
    const currentHeading = headingRef.current;
    if (logCount++ % 10 === 0) {
      console.log(`[Direction] heading=${currentHeading?.toFixed(1) ?? 'null'}, devices=${devices.size}, compassPerm=${compassPermission}`);
    }
    if (currentHeading === null) return;

    // Track when compass first comes online
    if (!compassOnlineRef.current) {
      compassOnlineRef.current = Date.now();
      console.log('[Direction] Compass just came online — using fast interval (300ms)');
    }

    devices.forEach((device) => {
      if (device.userId) {
        recordRssiObservation(device.userId, device.rssi, currentHeading);
      }
    });

    // After 5s of compass being online, slow down to normal 1000ms interval
    if (currentIntervalMs === 300 && compassOnlineRef.current && Date.now() - compassOnlineRef.current > 5000) {
      console.log('[Direction] Switching to normal interval (1000ms)');
      currentIntervalMs = 1000;
      clearInterval(intervalId);
      intervalId = setInterval(tick, 1000);
    }
  };

  intervalId = setInterval(tick, currentIntervalMs);
  return () => clearInterval(intervalId);
}, [radiusOn, isDemoMode, devices, headingRef, recordRssiObservation, compassPermission]);


  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getConversationStarter = (interests: string[]) => {
    if (!interests || interests.length === 0) return null;
    const starters = [
      `Ask about their favorite ${interests[0].toLowerCase()} experience`,
      `They love ${interests[0]} - what a great topic!`,
      `${interests[0]} enthusiast - share your thoughts!`,
    ];
    return starters[Math.floor(Math.random() * starters.length)];
  };

  return (
    <MobileLayout>
      {radiusOn && !loading && filteredNearby.length > 0 && <NearbyOnboardingOverlay />}
      <div className="px-5 py-6 space-y-5 max-w-lg mx-auto">
        {/* Header row: back + badges */}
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
            {isSimulatedData && isDemoMode && (
              <div className="flex items-center gap-1.5 text-warning text-xs font-medium bg-warning/10 px-2 py-1 rounded-full">
                <FlaskConical className="w-3 h-3" />
                <span>Demo</span>
              </div>
            )}
            {!isDemoMode && radiusOn && (
              <div className="flex items-center gap-1.5 text-primary text-xs font-medium bg-primary/10 px-2 py-1 rounded-full">
                <Bluetooth className="w-3 h-3" />
                <span>BLE</span>
              </div>
            )}
            {!isDemoMode && radiusOn && uwbSupported && uwbPeers.size > 0 && (
              <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-medium bg-emerald-500/10 px-2 py-1 rounded-full">
                <Radio className="w-3 h-3" />
                <span>UWB</span>
              </div>
            )}
            {!isDemoMode && radiusOn && wifiRttSupported && rttAccessPoints.length > 0 && (
              <div className="flex items-center gap-1.5 text-violet-600 text-xs font-medium bg-violet-500/10 px-2 py-1 rounded-full">
                <Zap className="w-3 h-3" />
                <span>RTT</span>
              </div>
            )}
          </div>

          {/* Radius Toggle — top-level */}
          <RadiusToggleButton radiusOn={radiusOn} onToggle={() => {
            const next = !radiusOn;
            setRadiusOn(next);
            // Request compass permission on iOS when turning Radius on (requires user gesture)
            if (next && !compassPermission) requestCompassPermission();
          }} />

          {/* Subtitle + scanning indicator */}
          <div className="flex items-center justify-center gap-2">
            <p className="text-sm text-foreground/70 drop-shadow-sm">
              {event?.name || "Discover people around you"}
            </p>
            {radiusOn && (
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <span className="text-[10px] font-medium text-primary uppercase tracking-wider animate-pulse">Scanning</span>
              </div>
            )}
          </div>

          {/* View Toggle */}
          <div className="flex justify-center">
            <ViewToggle view={viewMode} onViewChange={setViewMode} />
          </div>

          {/* Spark Score — horizontal, shown in radar mode */}
          {radiusOn && viewMode === "radar" && (
            <div className="flex justify-center">
              <ConnectivityScale />
            </div>
          )}

          {/* Direction calibration — manual offset tuner, radar mode only */}
          {radiusOn && !isDemoMode && viewMode === "radar" && (
            <div className="flex items-center justify-center gap-2 text-xs text-foreground/60">
              <span>Calibrate direction:</span>
              <button
                onClick={() => adjustOffset(-5)}
                className="w-7 h-7 rounded-full border border-foreground/20 hover:bg-foreground/10 active:scale-95 transition flex items-center justify-center"
                aria-label="Rotate dots counter-clockwise"
              >
                −
              </button>
              <span className="font-mono tabular-nums w-10 text-center">{Math.round(offsetDeg)}°</span>
              <button
                onClick={() => adjustOffset(5)}
                className="w-7 h-7 rounded-full border border-foreground/20 hover:bg-foreground/10 active:scale-95 transition flex items-center justify-center"
                aria-label="Rotate dots clockwise"
              >
                +
              </button>
              <button
                onClick={resetOffset}
                className="ml-1 underline underline-offset-2 hover:text-foreground/90"
              >
                reset
              </button>
            </div>
          )}
        </div>

        {/* People List */}
        <AnimatePresence mode="wait">
          {eventEnded ? (
            <motion.div
              key="event-ended"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <MobileCard variant="default" className="text-center py-16">
                <Square className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
                <h3 className="font-semibold text-lg mb-2 text-foreground">Event Has Ended</h3>
                <p className="text-sm text-muted-foreground px-4">
                  The host has wrapped this event. Thanks for attending!
                </p>
              </MobileCard>
            </motion.div>
          ) : !radiusOn ? (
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
          ) : loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex justify-center py-16"
            >
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </motion.div>
          ) : (viewMode === "radar" ? filteredNearby.filter(p => p.distance != null) : filteredNearby).length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
            >
              <MobileCard variant="default" className="text-center py-12">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-semibold text-lg mb-2 text-foreground">{activeFilters.size > 0 ? "No Matches" : viewMode === "radar" && filteredNearby.length > 0 ? "No One in Range" : "No One Nearby Yet"}</h3>
                <p className="text-sm text-muted-foreground px-4">
                  {activeFilters.size > 0 ? "Try removing some filters" : viewMode === "radar" && filteredNearby.length > 0 ? "People are checked in but none detected nearby yet" : "As people check in, they'll appear here"}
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
              className="-mx-5 -mb-6"
            >
              <NearbyRadar
                participants={filteredNearby.filter(p => p.distance != null)}
                connectionScores={connectionScores}
                highlightBlipId={highlightBlipId}
                onSaveContact={saveContact}
                isSaved={isSaved}
                isSaving={isSaving}
                getDirection={getDirection}
                myHeading={myLocation?.heading ?? compassHeading}
              />
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
              className="space-y-3"
            >
            {sortedNearby.map((person) => {
              const profile = person.profiles;
              const settings = person.visibility_settings?.[0];
              const starter = getConversationStarter(profile?.interests);
              const isExpanded = expandedCards.has(person.id);
              const sparkScore = connectionScores.get(person.id);
              // List view: prefer BLE distance (more accurate) over GPS-blended distance
              const listDist = person.bleDistance ?? person.distance;
              const distanceFt = listDist != null ? Math.round(listDist * 30) : null;

              return (
                <MobileCard
                  key={person.id}
                  variant="default"
                  className="space-y-3 relative"
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar + Distance */}
                    <div className="flex flex-col items-center gap-1 flex-shrink-0">
                      <div className="w-14 h-14 rounded-full bg-primary/10 border border-border flex items-center justify-center">
                        <span className="text-lg font-semibold text-primary">
                          {getInitials(profile?.display_name || "?")}
                        </span>
                      </div>
                      {distanceFt != null && (
                        <span className="text-[10px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                          ~{distanceFt}ft
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg truncate">
                            {settings?.show_full_name
                              ? profile?.display_name
                              : profile?.display_name?.split(" ")[0]}
                          </h3>
                          <SocialIcons links={profile?.social_links} />
                        </div>
                        <ProximityTimer 
                          lastProximityAt={person.last_proximity_at} 
                          className="flex-shrink-0"
                        />
                      </div>

                      {profile?.phonetic_name && (
                        <p className="text-xs text-muted-foreground italic">
                          {profile.phonetic_name}
                        </p>
                      )}

                      {settings?.show_bio && profile?.short_bio && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {profile.short_bio}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Interests */}
                  {settings?.show_interests && profile?.interests?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {profile.interests.slice(0, 4).map((interest: string) => (
                        <Chip key={interest} variant="muted" size="sm">
                          {interest}
                        </Chip>
                      ))}
                      {profile.interests.length > 4 && (
                        <Chip variant="muted" size="sm">
                          +{profile.interests.length - 4}
                        </Chip>
                      )}
                    </div>
                  )}

                  {/* Metadata Row + Spark Score */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {settings?.show_relation && person.relation_to_couple && (
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {person.relation_to_couple.replace(/_/g, " ")}
                        </span>
                      )}
                      {settings?.show_table && person.table_number && (
                        <span>Table {person.table_number}</span>
                      )}
                    </div>
                    {sparkScore && (
                      <div
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-white shadow-sm"
                        style={{ backgroundColor: sparkScore.color }}
                        title={`Spark Score: ${sparkScore.score}`}
                      >
                        <Zap className="w-3 h-3" />
                        <span>{sparkScore.score}</span>
                      </div>
                    )}
                  </div>

                  {/* Expanded Bio */}
                  {isExpanded && profile?.bio_sections && (
                    <ExpandedProfileCard sections={profile.bio_sections} />
                  )}

                  {/* Spark Connection */}
                  {isExpanded && (() => {
                    const simProfile = SIMULATED_PROFILES[person.user_id];
                    return simProfile?.sparkConnection ? (
                      <SparkConnectionSection connectionReason={simProfile.sparkConnection} />
                    ) : null;
                  })()}

                  {/* Intent Badge */}
                  {profile?.intent && (
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
                      hasSharedIntent("Networking with founders", profile.intent) 
                        ? "bg-amber-500/10 border-amber-500/20" 
                        : "bg-primary/5 border-primary/10"
                    }`}>
                      <Target className={`w-3.5 h-3.5 flex-shrink-0 ${
                        hasSharedIntent("Networking with founders", profile.intent) 
                          ? "text-amber-500" 
                          : "text-primary"
                      }`} />
                      <span className="text-sm font-semibold text-foreground">
                        {profile.intent}
                      </span>
                      {hasSharedIntent("Networking with founders", profile.intent) && (
                        <span className="ml-auto text-[10px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded-full uppercase">
                          shared intent
                        </span>
                      )}
                    </div>
                  )}

                  {/* Conversation Starter */}
                  {starter && settings?.show_interests && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-primary mb-0.5">
                          Conversation Starter
                        </p>
                        <p className="text-sm text-foreground">{starter}</p>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons — side by side, 50% each */}
                  <div className="flex gap-2">
                    {profile?.bio_sections && (
                      <button
                        onClick={() => toggleExpand(person.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-primary bg-primary/10 hover:bg-primary/15 active:scale-[0.98] rounded-lg py-2.5 transition-all"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>Show less</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>Learn more</span>
                          </>
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => saveContact(person)}
                      disabled={isSaving(person.user_id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-medium rounded-lg py-2.5 transition-all active:scale-[0.98] ${
                        isSaved(person.user_id)
                          ? "text-primary bg-primary/15 border border-primary/20"
                          : "text-muted-foreground bg-muted hover:bg-muted/80"
                      }`}
                    >
                      {isSaved(person.user_id) ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5" />
                          <span>{isSaving(person.user_id) ? "Saving…" : "Save Info"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </MobileCard>
              );
            })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MobileLayout>
  );
}
