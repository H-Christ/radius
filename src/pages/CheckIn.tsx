import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Shield, ArrowLeft, Check, Radio } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const CheckIn = () => {
  const { eventId } = useParams();
  const [event, setEvent] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    displayName: "",
    phoneticName: "",
    shortBio: "",
    interests: [] as string[],
    relationToCouple: "",
    visibilityRadius: "30ft" as "15ft" | "30ft",
    showFullName: true,
    showBio: true,
    showInterests: true,
    showTable: true,
    showRelation: true,
    tableNumber: "",
    consentGranted: false,
  });

  const interestOptions = [
    "Travel", "Photography", "Music", "Sports", "Food & Wine",
    "Technology", "Books", "Art", "Fitness", "Gaming",
    "Cooking", "Dancing", "Hiking", "Yoga", "Movies"
  ];

  useEffect(() => {
    fetchEventAndProfile();
  }, [eventId]);

  const fetchEventAndProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      const [eventResult, profileResult] = await Promise.all([
        supabase.from("events").select("*").eq("id", eventId).single(),
        supabase.from("profiles").select("*").eq("id", user.id).single()
      ]);

      if (eventResult.error) throw eventResult.error;
      if (profileResult.error && profileResult.error.code !== "PGRST116") {
        throw profileResult.error;
      }

      setEvent(eventResult.data);
      setProfile(profileResult.data);
      
      if (profileResult.data) {
        setFormData((prev) => ({
          ...prev,
          displayName: profileResult.data.display_name || "",
          phoneticName: profileResult.data.phonetic_name || "",
          shortBio: profileResult.data.short_bio || "",
          interests: profileResult.data.interests || [],
        }));
      }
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

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.consentGranted) {
      toast({
        variant: "destructive",
        title: "Consent Required",
        description: "Please grant consent to check in to the event.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Update or create profile
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          display_name: formData.displayName,
          phonetic_name: formData.phoneticName,
          short_bio: formData.shortBio,
          interests: formData.interests,
          updated_at: new Date().toISOString(),
        });

      if (profileError) throw profileError;

      // Create participant record
      const { data: participant, error: participantError } = await supabase
        .from("event_participants")
        .insert([{
          event_id: eventId,
          user_id: user.id,
          relation_to_couple: formData.relationToCouple as any,
          table_number: formData.tableNumber || null,
          checked_in_at: new Date().toISOString(),
          consent_granted_at: new Date().toISOString(),
          visibility_radius: formData.visibilityRadius as any,
        }])
        .select()
        .single();

      if (participantError) throw participantError;

      // Create visibility settings
      const { error: visibilityError } = await supabase
        .from("visibility_settings")
        .insert({
          participant_id: participant.id,
          show_full_name: formData.showFullName,
          show_bio: formData.showBio,
          show_interests: formData.showInterests,
          show_table: formData.showTable,
          show_relation: formData.showRelation,
        });

      if (visibilityError) throw visibilityError;

      // Log consent
      await supabase.from("consent_ledger").insert({
        participant_id: participant.id,
        action: "granted",
        scopes: ["profile_visibility", "proximity_discovery"],
        policy_version: "1.0",
      });

      toast({
        title: "Check-in Complete!",
        description: "You're now visible to nearby attendees.",
      });

      navigate(`/event/${eventId}/nearby`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleInterest = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto p-4 max-w-2xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/events")}
          className="mb-4 mt-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Events
        </Button>

        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-primary shadow-glow mb-4">
              <Shield className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Check In to {event?.name}</h1>
            <p className="text-muted-foreground">
              Complete your profile to discover nearby attendees
            </p>
          </div>

          <Card className="bg-gradient-card border-border/50 shadow-card">
            <CardHeader>
              <CardTitle>Your Profile</CardTitle>
              <CardDescription>
                This information will be visible to other attendees based on your privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCheckIn} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Display Name *</Label>
                    <Input
                      id="displayName"
                      value={formData.displayName}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      required
                      placeholder="How you'll appear to others"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phoneticName">Phonetic Pronunciation</Label>
                    <Input
                      id="phoneticName"
                      value={formData.phoneticName}
                      onChange={(e) => setFormData({ ...formData, phoneticName: e.target.value })}
                      placeholder="e.g., joh-n smith"
                    />
                    <p className="text-xs text-muted-foreground">
                      Help others pronounce your name correctly
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shortBio">Short Bio</Label>
                    <Textarea
                      id="shortBio"
                      value={formData.shortBio}
                      onChange={(e) => setFormData({ ...formData, shortBio: e.target.value })}
                      placeholder="A few words about yourself..."
                      maxLength={200}
                      rows={3}
                    />
                    <p className="text-xs text-muted-foreground text-right">
                      {formData.shortBio.length}/200
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Interests (select up to 5)</Label>
                    <div className="flex flex-wrap gap-2">
                      {interestOptions.map((interest) => (
                        <Badge
                          key={interest}
                          variant={formData.interests.includes(interest) ? "default" : "outline"}
                          className={`cursor-pointer transition-all ${
                            formData.interests.includes(interest)
                              ? "bg-gradient-primary"
                              : "hover:bg-secondary"
                          }`}
                          onClick={() => {
                            if (formData.interests.length < 5 || formData.interests.includes(interest)) {
                              toggleInterest(interest);
                            }
                          }}
                        >
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="relationToCouple">Relation to Couple *</Label>
                    <Select
                      value={formData.relationToCouple}
                      onValueChange={(value) => setFormData({ ...formData, relationToCouple: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select your relation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bride_side">Bride's Side</SelectItem>
                        <SelectItem value="groom_side">Groom's Side</SelectItem>
                        <SelectItem value="couple_friend">Friend of Both</SelectItem>
                        <SelectItem value="family">Family</SelectItem>
                        <SelectItem value="colleague">Colleague</SelectItem>
                        <SelectItem value="vendor">Vendor</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tableNumber">Table Number (optional)</Label>
                    <Input
                      id="tableNumber"
                      value={formData.tableNumber}
                      onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                      placeholder="e.g., Table 5"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-border/50">
                  <div>
                    <Label className="text-base">Visibility Radius</Label>
                    <p className="text-sm text-muted-foreground mb-3">
                      Choose how close someone needs to be to see your profile
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        type="button"
                        variant={formData.visibilityRadius === "15ft" ? "default" : "outline"}
                        className={formData.visibilityRadius === "15ft" ? "bg-gradient-primary" : ""}
                        onClick={() => setFormData({ ...formData, visibilityRadius: "15ft" })}
                      >
                        <Radio className="w-4 h-4 mr-2" />
                        15 feet
                      </Button>
                      <Button
                        type="button"
                        variant={formData.visibilityRadius === "30ft" ? "default" : "outline"}
                        className={formData.visibilityRadius === "30ft" ? "bg-gradient-primary" : ""}
                        onClick={() => setFormData({ ...formData, visibilityRadius: "30ft" })}
                      >
                        <Radio className="w-4 h-4 mr-2" />
                        30 feet
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label className="text-base mb-3 block">Profile Visibility</Label>
                    <div className="space-y-3">
                      {[
                        { key: "showFullName", label: "Show full name" },
                        { key: "showBio", label: "Show bio" },
                        { key: "showInterests", label: "Show interests" },
                        { key: "showTable", label: "Show table number" },
                        { key: "showRelation", label: "Show relation to couple" },
                      ].map(({ key, label }) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={key}
                            checked={formData[key as keyof typeof formData] as boolean}
                            onCheckedChange={(checked) =>
                              setFormData({ ...formData, [key]: checked })
                            }
                          />
                          <Label htmlFor={key} className="text-sm font-normal cursor-pointer">
                            {label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-border/50">
                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="consent"
                      checked={formData.consentGranted}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, consentGranted: checked as boolean })
                      }
                    />
                    <div className="space-y-1">
                      <Label htmlFor="consent" className="text-sm cursor-pointer leading-relaxed">
                        I consent to share my profile information with nearby attendees at this event
                      </Label>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Your data is event-scoped, ephemeral, and will be automatically deleted 24 hours after the event ends. You can revoke consent and leave at any time.
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-primary hover:shadow-glow transition-all"
                  disabled={submitting || !formData.consentGranted}
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                      Checking in...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Complete Check-In
                    </span>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CheckIn;
