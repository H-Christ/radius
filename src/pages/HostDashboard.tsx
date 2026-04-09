import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { Plus, Calendar, Users, Crown, Sparkles, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { getUserFriendlyError } from "@/lib/errorHandler";

type HostEvent = {
  id: string;
  name: string;
  date: string;
  venue: string | null;
  event_type: string | null;
  status: string | null;
  is_active: boolean;
};

const statusConfig: Record<string, { label: string; variant: "success" | "primary" | "secondary" | "default" }> = {
  draft: { label: "Draft", variant: "secondary" },
  pre_event: { label: "Pre-Event", variant: "primary" },
  live: { label: "Live", variant: "success" },
  wrapped: { label: "Wrapped", variant: "default" },
  archived: { label: "Archived", variant: "secondary" },
};

const typeIcons: Record<string, string> = {
  wedding: "💒",
  conference: "🎤",
  social: "🎉",
  custom: "✨",
};

export default function HostDashboard() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<HostEvent[]>([]);
  const [guestCounts, setGuestCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
      if (!session) navigate("/auth");
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session) navigate("/auth");
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) fetchEvents();
  }, [user]);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("host_id", user.id)
        .order("date", { ascending: false });

      if (error) throw error;
      setEvents(data || []);

      // Fetch guest counts for each event
      if (data && data.length > 0) {
        const counts: Record<string, number> = {};
        for (const event of data) {
          const { count } = await supabase
            .from("guests")
            .select("*", { count: "exact", head: true })
            .eq("event_id", event.id);
          counts[event.id] = count || 0;
        }
        setGuestCounts(counts);
      }
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-5 max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display text-white drop-shadow-md">Your Events</h1>
            <p className="text-sm text-white/70 mt-1 drop-shadow-sm">Manage and create events</p>
          </div>
          <MobileButton
            variant="primary"
            size="icon"
            onClick={() => navigate("/host/create")}
            className="rounded-full shadow-glow"
          >
            <Plus className="w-6 h-6" />
          </MobileButton>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : events.length === 0 ? (
          <MobileCard variant="elevated" className="text-center py-10 space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mx-auto">
              <Crown className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-lg">Host your first event</h3>
            <p className="text-sm text-muted-foreground px-4">
              It takes less than 2 minutes to set up. Your guests will love it.
            </p>
            <MobileButton
              variant="primary"
              size="lg"
              onClick={() => navigate("/host/create")}
              className="mx-auto"
            >
              <Sparkles className="w-5 h-5" />
              Create Event
            </MobileButton>
          </MobileCard>
        ) : (
          <div className="space-y-3">
            {events.map((event) => {
              const status = statusConfig[event.status || "draft"];
              const icon = typeIcons[event.event_type || "social"];
              return (
                <MobileCard
                  key={event.id}
                  variant="elevated"
                  onClick={() => navigate(`/host/event/${event.id}`)}
                  className="space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span className="text-2xl">{icon}</span>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">{event.name}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" />
                            {format(new Date(event.date), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Users className="w-4 h-4" />
                            {guestCounts[event.id] || 0} guests
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Chip
                        variant={status.variant === "success" ? "success" : status.variant === "primary" ? "primary" : "default"}
                        size="sm"
                      >
                        {event.status === "live" && (
                          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse mr-1" />
                        )}
                        {status.label}
                      </Chip>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </MobileCard>
              );
            })}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
