import { useState, useEffect, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { RadiusLogo } from "@/components/RadiusLogo";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileButton } from "@/components/ui/MobileButton";
import { Chip } from "@/components/ui/Chip";
import { Users, MapPin, Calendar, Radio, ArrowLeft, Shield, Radar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ViewToggle } from "@/components/nearby/ViewToggle";
import { NearbyRadar } from "@/components/nearby/NearbyRadar";
import { RadarFilters, RADAR_FILTERS } from "@/components/nearby/RadarFilters";
import { getSimulatedNearbyParticipants } from "@/data/simulatedNearby";
import { PeopleAroundYou } from "@/components/nearby/PeopleAroundYou";

interface CheckedInEvent {
  id: string;
  name: string;
  venue: string | null;
  nearby_count: number;
}

export default function NearbyStandalone() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [checkedInEvents, setCheckedInEvents] = useState<CheckedInEvent[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "radar">("list");
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());
  const [radiusOn, setRadiusOn] = useState(false);
  const [showRipple, setShowRipple] = useState(false);

  const handleRadiusToggle = useCallback(() => {
    if (!radiusOn) {
      setShowRipple(true);
      setTimeout(() => setShowRipple(false), 900);
    }
    setRadiusOn(!radiusOn);
  }, [radiusOn]);

  // Simulated nearby people for radar view when no event context
  const simulatedNearby = useMemo(() => getSimulatedNearbyParticipants(), []);

  const filteredNearby = useMemo(() => {
    if (activeFilters.size === 0) return simulatedNearby;
    const matchInterests = new Set<string>();
    RADAR_FILTERS.forEach(f => {
      if (activeFilters.has(f.id)) f.matchInterests.forEach(i => matchInterests.add(i.toLowerCase()));
    });
    return simulatedNearby.filter(person => {
      const interests: string[] = person.profiles?.interests || [];
      return interests.some(i => matchInterests.has(i.toLowerCase()));
    });
  }, [simulatedNearby, activeFilters]);

  const toggleFilter = (filterId: string) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(filterId)) next.delete(filterId);
      else next.add(filterId);
      return next;
    });
  };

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
      {/* Full-screen heavenly ripple on Radius activation */}
      {showRipple && (
        <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden">
          {/* Expanding radial glow */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: '200vmax',
              height: '200vmax',
              background: 'radial-gradient(circle, hsla(201,89%,50%,0.18) 0%, hsla(201,89%,50%,0.06) 30%, transparent 60%)',
              animation: 'ripple-expand 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
          {/* Shimmer sweep */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(120deg, transparent 20%, hsla(0,0%,100%,0.25) 40%, hsla(201,89%,80%,0.15) 50%, hsla(0,0%,100%,0.25) 60%, transparent 80%)',
              animation: 'shimmer-sweep 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
          {/* Secondary ring */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/20"
            style={{
              animation: 'ring-expand 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
        </div>
      )}
      <div className="px-5 py-6 space-y-5 max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-start gap-4">
          <button
            onClick={() => navigate("/events")}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-muted active:scale-95 transition-transform touch-target flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Radio className={`w-5 h-5 ${radiusOn ? "text-primary animate-pulse" : "text-primary"}`} />
              <h1 className="text-xl font-semibold text-foreground">Radius</h1>
              {radiusOn && (
                <div className="flex items-center gap-1.5 ml-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  <span className="text-[10px] font-medium text-primary uppercase tracking-wider animate-pulse">Scanning</span>
                </div>
              )}
            </div>
            <p className="text-sm text-foreground/70 mt-0.5 drop-shadow-sm">
              Discover people around you
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-success text-xs font-semibold bg-white/90 border border-success/20 px-2.5 py-1 rounded-full shadow-sm">
            <Shield className="w-3 h-3" />
            <span>Protected</span>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex justify-center">
          <ViewToggle view={viewMode} onViewChange={setViewMode} />
        </div>

        {/* Turn on/off Radius */}
        <div className="flex justify-center">
          <div
            className={cn(
              "group relative overflow-hidden rounded-full active:scale-[0.98] transition-all touch-target shadow-sm",
              radiusOn
                ? "bg-background border border-border"
                : "bg-charcoal animate-glow-pulse"
            )}
          >
            {/* Active state pulse ring */}
            {radiusOn && (
              <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-primary/5 animate-pulse" />
              </div>
            )}
            <div className={cn(
              "relative flex items-center gap-3 rounded-full px-5 py-2.5 overflow-hidden",
              radiusOn ? "bg-background" : "bg-charcoal"
            )}>
              {/* Texture overlay - only when off */}
              {!radiusOn && (
                <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")', backgroundSize: '128px 128px' }} />
              )}

              {/* Shimmer - only when off */}
              {!radiusOn && (
                <div className="absolute inset-0 z-10 pointer-events-none">
                  <div className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/8 to-transparent -skew-x-20 animate-shimmer" style={{ animationDuration: '4s' }} />
                </div>
              )}

              {/* Radius label */}
              <RadiusLogo size="sm" className={cn("relative z-20 leading-none self-center translate-y-[4px]", radiusOn ? "text-foreground" : "text-charcoal-foreground")} />

              {/* Pill toggle */}
              <div className={cn(
                "relative z-20 inline-flex items-center rounded-full p-0.5",
                radiusOn ? "bg-muted/60 border border-border/50" : "bg-white/10 border border-white/15"
              )}>
                <button
                  onClick={() => !radiusOn && handleRadiusToggle()}
                  className={cn(
                    "px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200",
                    !radiusOn
                      ? "bg-charcoal-foreground text-charcoal shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  On
                </button>
                <button
                  onClick={() => radiusOn && handleRadiusToggle()}
                  className={cn(
                    "px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200",
                    radiusOn
                      ? "bg-foreground text-background shadow-sm"
                      : "text-white/50 hover:text-white/70"
                  )}
                >
                  Off
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Radar or List View */}
        {viewMode === "radar" ? (
          <div className="space-y-4">
            <RadarFilters activeFilters={activeFilters} onToggle={toggleFilter} />
            {radiusOn ? (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </span>
                    <span className="text-xs font-bold text-primary uppercase tracking-widest animate-pulse">Live Scan Active</span>
                  </div>
                  <Chip variant="muted" size="sm">
                    {filteredNearby.length} Detected
                  </Chip>
                </div>
                <NearbyRadar
                  participants={filteredNearby}
                  connectionScores={new Map()}
                  highlightBlipId={null}
                  onSaveContact={() => {}}
                  isSaved={() => false}
                  isSaving={() => false}
                  className="mt-2"
                />
              </div>
            ) : (
              <MobileCard className="text-center py-12 flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <Radar className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-lg">Radar Disabled</h3>
                  <p className="text-sm text-muted-foreground max-w-[240px] mx-auto">
                    Turn on Radius to see a live map of people around you
                  </p>
                </div>
              </MobileCard>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* People Around You */}
            <PeopleAroundYou people={simulatedNearby} radiusOn={radiusOn} />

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
        )}
      </div>
    </MobileLayout>
  );
}
