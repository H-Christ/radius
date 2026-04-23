import { useEffect, useState } from "react";
import { RadiusLogo } from "@/components/RadiusLogo";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileInput } from "@/components/ui/MobileInput";
import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { QrCode, Calendar, MapPin, Users, Search, Plus, LogOut, Radar, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { IntentInlineInput } from "@/components/events/IntentInlineInput";
import { toast } from "sonner";
import { format } from "date-fns";
import { getUserFriendlyError } from "@/lib/errorHandler";

type Event = {
  id: string;
  name: string;
  date: string;
  venue: string | null;
  is_active: boolean | null;
  status: string | null;
};

type Participant = {
  checked_in_at: string | null;
  event_id: string;
  intent: string | null;
};
export default function Events() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showJoinCode, setShowJoinCode] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joiningEvent, setJoiningEvent] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchEvents();
    }
  }, [user]);

  const fetchEvents = async () => {
    try {
      // First get the user's participations
      const { data: participantsData, error: participantsError } = await supabase
        .from("event_participants")
        .select("event_id, checked_in_at, intent")
        .eq("user_id", user.id);

      if (participantsError) throw participantsError;
      setParticipants(participantsData || []);

      // Only fetch events the user is a participant of or hosts
      const participantEventIds = (participantsData || []).map(p => p.event_id);
      
      const { data: eventsData, error: eventsError } = await supabase
        .from("events")
        .select("*")
        .eq("is_active", true)
        .or(`host_id.eq.${user.id}${participantEventIds.length > 0 ? `,id.in.(${participantEventIds.join(",")})` : ""}`)
        .order("date", { ascending: true });

      if (eventsError) throw eventsError;
      setEvents(eventsData || []);
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const isCheckedIn = (eventId: string) => {
    return participants.some((p) => p.event_id === eventId && p.checked_in_at);
  };

  const filteredEvents = events.filter((event) =>
    event.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Validate event code format (alphanumeric, up to 36 chars for UUID or 6 for short codes)
  const isValidEventCode = (code: string): boolean => {
    // Accept 6-char alphanumeric codes or UUIDs
    const shortCodeRegex = /^[A-Z0-9]{6}$/;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return shortCodeRegex.test(code) || uuidRegex.test(code);
  };

  const handleJoinEvent = async () => {
    const trimmedCode = joinCode.trim().toUpperCase();
    
    if (!trimmedCode) {
      toast.error("Please enter an event code");
      return;
    }
    
    if (!isValidEventCode(trimmedCode)) {
      toast.error("Please enter a valid event code");
      return;
    }
    
    setJoiningEvent(true);
    
    try {
      // Demo event — always available, no DB lookup needed
      if (trimmedCode.toUpperCase() === "WED026") {
        navigate(`/event/a1b2c3d4-e5f6-7890-abcd-ef1234567890/checkin`);
        return;
      }

      // Use secure RPC function for event code lookup
      const { data: events, error } = await supabase
        .rpc("get_event_by_code", { p_code: trimmedCode });
      
      if (error) throw error;
      
      const event = events?.[0];
      if (!event) {
        toast.error("Event not found or is no longer active");
        return;
      }
      
      navigate(`/event/${event.id}/checkin`);
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setJoiningEvent(false);
    }
  };

  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-5 max-w-lg mx-auto">
        {/* Turn on Radius — pinned to top */}
        <div className="flex justify-center">
          <button
            onClick={() => navigate("/nearby")}
            className="group relative overflow-hidden rounded-full bg-charcoal active:scale-[0.98] transition-transform touch-target shadow-sm"
          >
            <div className="relative flex items-center justify-center gap-2.5 rounded-full bg-charcoal px-6 py-3 overflow-hidden">
              {/* Stone/leather texture overlay */}
              <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")', backgroundSize: '128px 128px' }} />

              {/* Shimmer effect */}
              <div className="absolute inset-0 z-10 pointer-events-none">
                <div className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/8 to-transparent -skew-x-20 animate-shimmer" style={{ animationDuration: '4s' }} />
              </div>

              {/* Subtle radar pulse bg */}
              <div className="absolute inset-0 opacity-[0.07]">
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-white/30 animate-ping" style={{ animationDuration: '3s' }} />
              </div>
              
              <div className="relative z-20 flex items-center gap-1">
                <Radar className="w-5 h-5 text-charcoal-foreground" />
                <UserRound className="w-4 h-4 text-charcoal-foreground -ml-1" />
              </div>
              <RadiusLogo size="sm" className="relative z-20 text-charcoal-foreground" />
            </div>
          </button>
        </div>

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display">Events</h1>
            <p className="text-sm text-foreground/70 mt-1 drop-shadow-sm">
              Check in to discover nearby attendees
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-muted/50 active:scale-95 transition-transform touch-target"
          >
            <LogOut className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Join with Code */}
        <MobileCard variant="elevated" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-accent/15 flex items-center justify-center flex-shrink-0">
              <QrCode className="w-6 h-6 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold">Join with Code</h3>
              <p className="text-sm text-muted-foreground">
                Enter event code or scan QR
              </p>
            </div>
          </div>

          {showJoinCode ? (
            <div className="space-y-3">
              <MobileInput
                placeholder="Enter 6-digit code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="text-center text-lg tracking-widest font-mono"
                maxLength={6}
              />
              <div className="flex gap-3">
                <MobileButton
                  variant="ghost"
                  size="md"
                  className="flex-1"
                  onClick={() => {
                    setShowJoinCode(false);
                    setJoinCode("");
                  }}
                >
                  Cancel
                </MobileButton>
                <MobileButton
                  variant="accent"
                  size="md"
                  className="flex-1"
                  onClick={handleJoinEvent}
                  loading={joiningEvent}
                >
                  Join
                </MobileButton>
              </div>
            </div>
          ) : (
            <MobileButton
              variant="accent"
              size="md"
              className="w-full"
              onClick={() => setShowJoinCode(true)}
            >
              <Plus className="w-5 h-5" />
              Enter Code
            </MobileButton>
          )}
        </MobileCard>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-muted/50 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all touch-target"
          />
        </div>

        {/* Events List */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground/70 uppercase tracking-wider drop-shadow-sm">
            Your Events
          </h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredEvents.length === 0 ? (
            <MobileCard variant="glass" className="text-center py-10">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <h3 className="font-semibold mb-1">No Events Yet</h3>
              <p className="text-sm text-muted-foreground">
                Events will appear here when you're invited
              </p>
            </MobileCard>
          ) : (
            filteredEvents.map((event) => {
              const checkedIn = isCheckedIn(event.id);
              return (
                <MobileCard
                  key={event.id}
                  variant="elevated"
                  onClick={() => {
                    if (event.status === "wrapped" || event.status === "archived") return;
                    navigate(
                      checkedIn
                        ? `/event/${event.id}/nearby`
                        : `/event/${event.id}/checkin`
                    );
                  }}
                  className="space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg truncate">
                        {event.name}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 flex-shrink-0" />
                          {format(new Date(event.date), "MMM d")}
                        </span>
                      </div>
                    </div>
                    {event.status === "wrapped" || event.status === "archived" ? (
                      <Chip variant="default" size="sm">Ended</Chip>
                    ) : checkedIn ? (
                      <Chip variant="success" size="sm">
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                          Live
                        </span>
                      </Chip>
                    ) : (
                      <Chip variant="primary" size="sm">Check In</Chip>
                    )}
                  </div>

                  {event.venue && (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  )}

                  {/* Per-event intent */}
                  <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                    <IntentInlineInput
                      initialValue={participants.find(p => p.event_id === event.id)?.intent || ""}
                      eventId={event.id}
                    />
                  </div>
                </MobileCard>
              );
            })
          )}
        </div>
      </div>
    </MobileLayout>
  );
}
