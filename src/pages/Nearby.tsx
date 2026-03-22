import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { ArrowLeft, Radio, Users, Shield, Sparkles, Timer, FlaskConical, ChevronDown, ChevronUp, Target, Zap, Bookmark, BookmarkCheck, Bluetooth, BluetoothOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserFriendlyError } from "@/lib/errorHandler";
import { useProximity } from "@/hooks/use-proximity";
import { ProximityTimer } from "@/components/ProximityTimer";
import { getSimulatedNearbyParticipants, TEST_EVENT, SIMULATED_PROFILES } from "@/data/simulatedNearby";
import { NearbyRadar } from "@/components/nearby/NearbyRadar";
import { ViewToggle } from "@/components/nearby/ViewToggle";
import { SocialIcons } from "@/components/nearby/SocialIcons";
import { ExpandedProfileCard } from "@/components/nearby/ExpandedProfileCard";
import { SparkConnectionSection } from "@/components/nearby/SparkConnectionSection";
import { RadarFilters, RADAR_FILTERS } from "@/components/nearby/RadarFilters";
import { SharedIntentBanner } from "@/components/nearby/SharedIntentBanner";
import { RadiusToggleButton } from "@/components/nearby/RadiusToggleButton";
import { ConnectivityScale } from "@/components/nearby/ConnectivityScale";
import { useConnectionScores, hasSharedIntent, scoreToColor } from "@/hooks/use-connection-scores";
import { useSavedContacts } from "@/hooks/use-saved-contacts";
import { NearbyOnboardingOverlay } from "@/components/nearby/NearbyOnboardingOverlay";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { useBluetoothProximity } from "@/hooks/use-bluetooth-proximity";

export default function Nearby() {
  const { isDemoMode } = useDemoMode();
  const { eventId } = useParams();
  const [nearby, setNearby] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<any>(null);
  const [authorized, setAuthorized] = useState(false);
  const [currentParticipantId, setCurrentParticipantId] = useState<string | undefined>();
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

  useEffect(() => {
    if (eventId) {
      checkAuthorizationAndFetch();
    } else {
      navigate('/events');
    }
  }, [eventId]);

  const checkAuthorizationAndFetch = async () => {
    try {
      // First verify current user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/auth');
        return;
      }

      // Check if user is a checked-in participant
      const { data: participation, error: participationError } = await supabase
        .from('event_participants')
        .select('id, checked_in_at')
        .eq('event_id', eventId)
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

  const fetchNearbyPeople = async () => {
    try {
      // Fetch event info
      const eventResult = await supabase
        .from("events")
        .select("*")
        .eq("id", eventId)
        .maybeSingle();

      if (eventResult.data) setEvent(eventResult.data);

      // For test event, always use simulated data
      if (eventId === TEST_EVENT.id) {
        const simulatedData = getSimulatedNearbyParticipants();
        setNearby(simulatedData);
        setIsSimulatedData(true);
        setLoading(false);
        return;
      }

      // For real events, use server-side visibility masking RPC
      const { data: visibleProfiles, error: rpcError } = await supabase
        .rpc('get_visible_profiles_for_event', { p_event_id: eventId });

      if (rpcError) throw rpcError;

      // Map RPC results to the shape expected by the UI
      const participantsWithProfiles = (visibleProfiles || []).map((row: any) => ({
        id: row.participant_id,
        user_id: row.user_id,
        relation_to_couple: row.relation_to_couple,
        table_number: row.table_number,
        last_proximity_at: row.last_proximity_at,
        checked_in_at: row.checked_in_at,
        profiles: {
          display_name: row.display_name,
          first_name: row.first_name,
          phonetic_name: row.phonetic_name,
          short_bio: row.short_bio,
          interests: row.interests,
          photo_url: row.photo_url,
          intent: row.intent,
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
      }));

      setNearby(participantsWithProfiles);
      setIsSimulatedData(false);
    } catch (error) {
      // If there's an error and this is the test event, fall back to simulated data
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
  };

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
          </div>

          {/* Radius Toggle — top-level */}
          <RadiusToggleButton radiusOn={radiusOn} onToggle={() => setRadiusOn(prev => !prev)} />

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
        </div>

        {/* People List */}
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
          ) : filteredNearby.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
            >
              <MobileCard variant="default" className="text-center py-12">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-semibold text-lg mb-2 text-foreground">{activeFilters.size > 0 ? "No Matches" : "No One Nearby Yet"}</h3>
                <p className="text-sm text-muted-foreground px-4">
                  {activeFilters.size > 0 ? "Try removing some filters" : "As people check in, they'll appear here"}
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
              <NearbyRadar participants={filteredNearby} connectionScores={connectionScores} highlightBlipId={highlightBlipId} onSaveContact={saveContact} isSaved={isSaved} isSaving={isSaving} />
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
              const distanceFt = person.distance != null ? Math.round(person.distance * 30) : null;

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
