import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileButton } from "@/components/ui/MobileButton";
import { Users, MapPin, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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

      // Get events the user is checked into (checked_in_at is not null)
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
        // Get nearby counts for each event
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
      <div className="px-4 py-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Nearby</h1>
          <p className="text-muted-foreground">
            See who's at your events
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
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
    </MobileLayout>
  );
}
