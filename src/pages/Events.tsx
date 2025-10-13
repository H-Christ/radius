import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, Users, LogOut, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type Event = {
  id: string;
  name: string;
  date: string;
  venue: string | null;
  is_active: boolean;
};

type Participant = {
  checked_in_at: string | null;
  event_id: string;
};

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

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
      const { data: eventsData, error: eventsError } = await supabase
        .from("events")
        .select("*")
        .eq("is_active", true)
        .order("date", { ascending: true });

      if (eventsError) throw eventsError;

      const { data: participantsData, error: participantsError } = await supabase
        .from("event_participants")
        .select("event_id, checked_in_at")
        .eq("user_id", user.id);

      if (participantsError) throw participantsError;

      setEvents(eventsData || []);
      setParticipants(participantsData || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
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

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto p-4 max-w-4xl">
        <div className="flex items-center justify-between mb-8 pt-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Your Events
            </h1>
            <p className="text-muted-foreground mt-2">
              Check in to discover nearby attendees
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleSignOut}
            className="border-border/50"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : events.length === 0 ? (
          <Card className="bg-gradient-card border-border/50">
            <CardContent className="p-12 text-center">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Events Yet</h3>
              <p className="text-muted-foreground mb-4">
                Events will appear here when you're invited
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {events.map((event) => {
              const checkedIn = isCheckedIn(event.id);
              return (
                <Card
                  key={event.id}
                  className="bg-gradient-card border-border/50 hover:shadow-card transition-all cursor-pointer"
                  onClick={() => navigate(checkedIn ? `/event/${event.id}/nearby` : `/event/${event.id}/checkin`)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-2xl mb-2">{event.name}</CardTitle>
                        <CardDescription className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {format(new Date(event.date), "PPP")}
                          </div>
                          {event.venue && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              {event.venue}
                            </div>
                          )}
                        </CardDescription>
                      </div>
                      {checkedIn ? (
                        <div className="flex items-center gap-2 text-success text-sm font-medium">
                          <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
                          Checked In
                        </div>
                      ) : (
                        <Button size="sm" className="bg-gradient-primary">
                          <Plus className="w-4 h-4 mr-1" />
                          Check In
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
