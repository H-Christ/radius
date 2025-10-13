import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Radio, Users, Sparkles, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Nearby = () => {
  const { eventId } = useParams();
  const [nearby, setNearby] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchNearbyPeople();
  }, [eventId]);

  const fetchNearbyPeople = async () => {
    try {
      const { data, error } = await supabase
        .from("event_participants")
        .select(`
          *,
          profiles:user_id (
            display_name,
            phonetic_name,
            short_bio,
            interests,
            photo_url
          ),
          visibility_settings (*)
        `)
        .eq("event_id", eventId)
        .not("checked_in_at", "is", null);

      if (error) throw error;
      setNearby(data || []);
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

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto p-4 max-w-4xl">
        <Button variant="ghost" onClick={() => navigate("/events")} className="mb-4 mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Events
        </Button>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Radio className="w-8 h-8 text-primary animate-pulse" />
                Nearby Attendees
              </h1>
              <p className="text-muted-foreground mt-2">
                {nearby.length} {nearby.length === 1 ? "person" : "people"} within your radius
              </p>
            </div>
            <div className="flex items-center gap-2 text-success text-sm">
              <Shield className="w-4 h-4" />
              <span>Protected</span>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : nearby.length === 0 ? (
            <Card className="bg-gradient-card border-border/50">
              <CardContent className="p-12 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No One Nearby Yet</h3>
                <p className="text-muted-foreground">
                  As people check in, they'll appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {nearby.map((person) => {
                const profile = person.profiles;
                const settings = person.visibility_settings?.[0];
                
                return (
                  <Card key={person.id} className="bg-gradient-card border-border/50 hover:shadow-card transition-all">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        <Avatar className="w-16 h-16 border-2 border-primary/20">
                          <AvatarFallback className="bg-gradient-primary text-primary-foreground text-lg">
                            {getInitials(profile?.display_name || "?")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <CardTitle className="text-xl mb-1">
                            {settings?.show_full_name ? profile?.display_name : profile?.display_name?.split(" ")[0]}
                          </CardTitle>
                          {profile?.phonetic_name && (
                            <p className="text-sm text-muted-foreground italic mb-2">
                              {profile.phonetic_name}
                            </p>
                          )}
                          {settings?.show_bio && profile?.short_bio && (
                            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                              {profile.short_bio}
                            </p>
                          )}
                          {settings?.show_interests && profile?.interests && profile.interests.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {profile.interests.map((interest: string) => (
                                <Badge key={interest} variant="outline" className="text-xs">
                                  {interest}
                                </Badge>
                              ))}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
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
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Nearby;
