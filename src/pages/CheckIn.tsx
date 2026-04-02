import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileInput } from "@/components/ui/MobileInput";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileToggle } from "@/components/ui/MobileToggle";
import { Chip } from "@/components/ui/Chip";
import { ProfileImportButtons } from "@/components/checkin/ProfileImportButtons";
import { SocialLinksToggle } from "@/components/checkin/SocialLinksToggle";
import { IntentSelector } from "@/components/checkin/IntentSelector";
import { ArrowLeft, ArrowRight, Shield, Check, Camera, Volume2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserFriendlyError } from "@/lib/errorHandler";

type Step = "profile" | "privacy" | "consent";

const relationOptions = [
  { value: "bride_side", label: "Bride's Side" },
  { value: "groom_side", label: "Groom's Side" },
  { value: "family", label: "Family" },
  { value: "couple_friend", label: "Mutual Friend" },
  { value: "colleague", label: "Colleague" },
  { value: "vendor", label: "Vendor" },
];

const interestOptions = [
  "Travel", "Photography", "Cooking", "Sports", "Music",
  "Reading", "Gaming", "Art", "Tech", "Nature", "Fitness", "Movies"
];

export default function CheckIn() {
  const navigate = useNavigate();
  const { eventId } = useParams();
  const [step, setStep] = useState<Step>("profile");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [event, setEvent] = useState<any>(null);

  // Profile state
  const [displayName, setDisplayName] = useState("");
  const [phoneticName, setPhoneticName] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [relation, setRelation] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [intent, setIntent] = useState("");

  // Privacy state
  const [showFullName, setShowFullName] = useState(true);
  const [showPhoto, setShowPhoto] = useState(true);
  const [showBio, setShowBio] = useState(true);
  const [showTable, setShowTable] = useState(true);
  const [showInterests, setShowInterests] = useState(true);
  const [showRelation, setShowRelation] = useState(true);
  const [showSocialLinks, setShowSocialLinks] = useState(true);
  const [visibilityRadius, setVisibilityRadius] = useState<"15ft" | "30ft">("30ft");
  const [ghostMode, setGhostMode] = useState(false);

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
        supabase.rpc("get_event_for_checkin", { p_event_id: eventId }),
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()
      ]);

      if (eventResult.error) throw eventResult.error;
      const eventData = (eventResult.data as any)?.[0];
      if (!eventData) {
        toast.error("Event not found");
        navigate("/events");
        return;
      }
      setEvent(eventData);

      if (profileResult.data) {
        setDisplayName(profileResult.data.display_name || "");
        setPhoneticName(profileResult.data.phonetic_name || "");
        setShortBio(profileResult.data.short_bio || "");
        setInterests(profileResult.data.interests || []);
        setIntent((profileResult.data as any).intent || "");
      }
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setInitialLoading(false);
    }
  };

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : prev.length < 5 ? [...prev, interest] : prev
    );
  };

  const handleComplete = async () => {
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Update or create profile
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          display_name: displayName,
          phonetic_name: phoneticName,
          short_bio: shortBio,
          interests: interests,
          intent: intent.trim() || null,
          updated_at: new Date().toISOString(),
        });

      if (profileError) throw profileError;

      // Create or update participant record (handles re-check-in)
      console.log("[CheckIn] Looking for existing participant:", { eventId, userId: user.id });
      const { data: existing, error: lookupError } = await supabase
        .from("event_participants")
        .select("id")
        .eq("event_id", eventId!)
        .eq("user_id", user.id)
        .maybeSingle();
      
      console.log("[CheckIn] Lookup result:", { existing, lookupError, willInsert: !existing });

      let participant;
      if (existing) {
        const { data, error: updateError } = await supabase
          .from("event_participants")
          .update({
            relation_to_couple: relation ? (relation as any) : null,
            table_number: tableNumber || null,
            visibility_radius: visibilityRadius,
            is_visible: !ghostMode,
          })
          .eq("id", existing.id)
          .select()
          .single();
        if (updateError) throw updateError;
        participant = data;
      } else {
        const { data, error: insertError } = await supabase
          .from("event_participants")
          .insert([{
            event_id: eventId,
            user_id: user.id,
            relation_to_couple: relation ? (relation as any) : null,
            table_number: tableNumber || null,
            checked_in_at: new Date().toISOString(),
            consent_granted_at: new Date().toISOString(),
            visibility_radius: visibilityRadius,
            is_visible: !ghostMode,
          }])
          .select()
          .single();
        if (insertError) throw insertError;
        participant = data;
      }

      // Upsert visibility settings
      const { error: visibilityError } = await supabase
        .from("visibility_settings")
        .upsert({
          participant_id: participant.id,
          show_full_name: showFullName,
          show_photo: showPhoto,
          show_bio: showBio,
          show_interests: showInterests,
          show_table: showTable,
          show_relation: showRelation,
          ghost_mode: ghostMode,
        }, { onConflict: "participant_id" });

      if (visibilityError) throw visibilityError;

      // Log consent via immutable hash-chained ledger
      const { error: consentError } = await supabase.rpc("record_consent_event", {
        p_user_id: user.id,
        p_consent_type: "EVENT_CHECKIN",
        p_status: "GRANTED",
        p_event_context: {
          event_id: eventId,
          participant_id: participant.id,
          scopes: ["profile_visibility", "proximity_discovery"],
        },
        p_participant_id: participant.id,
        p_scopes: ["profile_visibility", "proximity_discovery"],
        p_policy_version: "1.0",
      });

      if (consentError) {
        console.error("Consent ledger error:", consentError);
        // Non-blocking — check-in still succeeds even if ledger write fails
      }

      toast.success("Check-in complete! You're now discoverable.");
      navigate(`/event/${eventId}/nearby`);
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <MobileLayout showNav={false}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </MobileLayout>
    );
  }

  const renderStep = () => {
    switch (step) {
      case "profile":
        return (
          <div className="space-y-5 animate-fade-up">
            <div className="text-center mb-4">
              <h2 className="text-xl font-semibold font-display">Your Profile</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Tell others a bit about yourself
              </p>
            </div>

            {/* Photo placeholder */}
            <div className="flex justify-center">
              <button className="w-24 h-24 rounded-full bg-muted/50 border-2 border-dashed border-border flex items-center justify-center active:scale-95 transition-transform touch-target">
                <Camera className="w-8 h-8 text-muted-foreground" />
              </button>
            </div>

            <MobileInput
              label="Display Name"
              placeholder="What should people call you?"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />

            <div className="relative">
              <MobileInput
                label="Phonetic Pronunciation"
                placeholder="e.g., joh-n smith"
                value={phoneticName}
                onChange={(e) => setPhoneticName(e.target.value)}
              />
              <Volume2 className="absolute right-4 top-10 w-5 h-5 text-muted-foreground pointer-events-none" />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">Short Bio</label>
              <p className="text-xs text-muted-foreground mb-2">
                Import from your social profile or write your own
              </p>
              <ProfileImportButtons 
                displayName={displayName}
                onImport={(data) => {
                  setShortBio(data.bio);
                  if (data.interests && data.interests.length > 0) {
                    setInterests(data.interests.slice(0, 5));
                  }
                }}
              />
              <MobileInput
                placeholder="A few words about you..."
                value={shortBio}
                onChange={(e) => setShortBio(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">Relation to Couple</label>
              <div className="grid grid-cols-2 gap-2">
                {relationOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setRelation(opt.value)}
                    className={`p-3 rounded-xl border text-sm font-medium transition-all active:scale-[0.98] touch-target ${
                      relation === opt.value
                        ? "bg-primary/15 border-primary text-primary"
                        : "bg-muted/30 border-border text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <MobileInput
              label="Table Number (Optional)"
              placeholder="e.g., Table 5"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
            />

            <div className="space-y-2">
              <label className="block text-sm font-medium">
                Interests <span className="text-muted-foreground font-normal">(up to 5)</span>
              </label>
              <div className="flex flex-wrap gap-2 mt-2">
                {interestOptions.map((interest) => (
                  <Chip
                    key={interest}
                    variant={interests.includes(interest) ? "primary" : "muted"}
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest}
                  </Chip>
                ))}
              </div>
            </div>

            {/* Intent Selection */}
            <IntentSelector value={intent} onChange={setIntent} />
          </div>
        );

      case "privacy":
        return (
          <div className="space-y-4 animate-fade-up">
            <div className="text-center mb-4">
              <h2 className="text-xl font-semibold font-display">Privacy Controls</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Choose what others can see about you
              </p>
            </div>

            <MobileCard variant="glass" className="p-3">
              <div className="flex items-center gap-3 text-sm">
                <Shield className="w-5 h-5 text-success flex-shrink-0" />
                <span className="text-muted-foreground">
                  All settings can be changed anytime
                </span>
              </div>
            </MobileCard>

            <div className="space-y-3">
              <MobileToggle
                checked={showFullName}
                onChange={setShowFullName}
                label="Show Full Name"
                description="Display your complete name"
              />
              <MobileToggle
                checked={showPhoto}
                onChange={setShowPhoto}
                label="Show Photo"
                description="Let others see your picture"
              />
              <MobileToggle
                checked={showBio}
                onChange={setShowBio}
                label="Show Bio"
                description="Share your short bio"
              />
              <MobileToggle
                checked={showTable}
                onChange={setShowTable}
                label="Show Table Number"
                description="Help people find you"
              />
              <MobileToggle
                checked={showInterests}
                onChange={setShowInterests}
                label="Show Interests"
                description="Enable conversation starters"
              />
              
              <SocialLinksToggle
                checked={showSocialLinks}
                onChange={setShowSocialLinks}
              />
            </div>

            <div className="space-y-2 pt-4">
              <label className="block text-sm font-medium">Discovery Radius</label>
              <div className="grid grid-cols-2 gap-3">
                {(["15ft", "30ft"] as const).map((radius) => (
                  <button
                    key={radius}
                    onClick={() => setVisibilityRadius(radius)}
                    className={`p-4 rounded-xl border text-center transition-all active:scale-[0.98] touch-target ${
                      visibilityRadius === radius
                        ? "bg-primary/15 border-primary"
                        : "bg-muted/30 border-border"
                    }`}
                  >
                    <div className={`text-2xl font-bold ${visibilityRadius === radius ? "text-primary" : "text-foreground"}`}>
                      {radius}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {radius === "15ft" ? "Intimate" : "Social"}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <MobileToggle
              checked={ghostMode}
              onChange={setGhostMode}
              label="Ghost Mode"
              description="Browse without being visible"
            />
          </div>
        );

      case "consent":
        return (
          <div className="space-y-5 animate-fade-up">
            <div className="text-center mb-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-success/15 mb-4">
                <Shield className="w-8 h-8 text-success" />
              </div>
              <h2 className="text-xl font-semibold font-display">Consent & Privacy</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Review and confirm your participation
              </p>
            </div>

            <MobileCard variant="elevated" className="space-y-4">
              <h3 className="font-semibold">By checking in, you agree to:</h3>
              <ul className="space-y-3">
                {[
                  "Share your selected profile info with nearby guests",
                  "Receive proximity-based discovery within your radius",
                  "Your data is encrypted and event-scoped",
                  "You can revoke consent anytime from settings",
                  "Profile data auto-deletes 24 hours after the event",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </MobileCard>

            <MobileCard variant="glass" className="text-center">
              <p className="text-xs text-muted-foreground">
                We never share your data outside this event. Read our{" "}
                <a href="#" className="text-primary underline">
                  Privacy Policy
                </a>{" "}
                for details.
              </p>
            </MobileCard>
          </div>
        );
    }
  };

  const canProceed = () => {
    if (step === "profile") return displayName.trim().length > 0;
    return true;
  };

  const handleNext = () => {
    if (step === "profile") setStep("privacy");
    else if (step === "privacy") setStep("consent");
    else handleComplete();
  };

  const handleBack = () => {
    if (step === "privacy") setStep("profile");
    else if (step === "consent") setStep("privacy");
    else navigate("/events");
  };

  return (
    <MobileLayout showNav={false}>
      <div className="min-h-screen flex flex-col max-w-lg mx-auto">
        {/* Header */}
        <div className="px-5 py-4 flex items-center gap-4 border-b border-border/50">
          <button
            onClick={handleBack}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-muted/50 active:scale-95 transition-transform touch-target"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold font-display truncate">
              {event?.name || "Check In"}
            </h1>
            <p className="text-xs text-muted-foreground">
              Step {step === "profile" ? 1 : step === "privacy" ? 2 : 3} of 3
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="px-5 py-3">
          <div className="h-1.5 bg-muted/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{
                width: step === "profile" ? "33%" : step === "privacy" ? "66%" : "100%",
              }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 px-5 py-4 overflow-y-auto scroll-container">
          {renderStep()}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border/50">
          <MobileButton
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleNext}
            disabled={!canProceed()}
            loading={loading}
          >
            {step === "consent" ? (
              <>
                <Check className="w-5 h-5" />
                Confirm & Enter
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </MobileButton>
        </div>
      </div>
    </MobileLayout>
  );
}
