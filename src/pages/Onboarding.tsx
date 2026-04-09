import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileInput } from "@/components/ui/MobileInput";
import { MobileToggle } from "@/components/ui/MobileToggle";
import { Chip } from "@/components/ui/Chip";
import { IntentSelector } from "@/components/checkin/IntentSelector";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserFriendlyError } from "@/lib/errorHandler";
import {
  User, Camera, ChevronRight, ChevronLeft, Target,
  Eye, EyeOff, Shield, Sparkles, Check
} from "lucide-react";
import { cn } from "@/lib/utils";

const INTEREST_SUGGESTIONS = [
  "Design", "AI / ML", "Startups", "Travel", "Music",
  "Crypto", "Climate", "Photography", "Wellness", "Food & Wine",
  "Engineering", "Marketing", "Finance", "Gaming", "Sports",
];

const TOTAL_STEPS = 3;

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Step 1: Profile
  const [displayName, setDisplayName] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Step 2: Intent
  const [intent, setIntent] = useState("");

  // Step 3: Visibility
  const [showPhoto, setShowPhoto] = useState(true);
  const [showBio, setShowBio] = useState(true);
  const [showInterests, setShowInterests] = useState(true);

  // Load existing profile data
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/auth"); return; }
      const { data } = await supabase
        .from("profiles")
        .select("display_name, short_bio, interests, intent, photo_url")
        .eq("id", user.id)
        .maybeSingle();
      if (data) {
        setDisplayName(data.display_name || "");
        setShortBio(data.short_bio || "");
        setSelectedInterests(data.interests || []);
        setIntent(data.intent || "");
        setPhotoUrl(data.photo_url || null);
      }
    })();
  }, [navigate]);

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : prev.length < 8 ? [...prev, interest] : prev
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    setUploadingPhoto(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/avatar.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(path);

      const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;
      setPhotoUrl(publicUrl);

      await supabase.from("profiles").upsert({
        id: user.id,
        display_name: displayName.trim() || "Anonymous",
        photo_url: publicUrl,
        updated_at: new Date().toISOString(),
      }, { onConflict: "id" });

      toast.success("Photo uploaded!");
    } catch (err) {
      toast.error(getUserFriendlyError(err));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const trimmedName = displayName.trim();
      if (!trimmedName) {
        toast.error("Please enter a display name");
        setSaving(false);
        return;
      }

      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        display_name: trimmedName,
        short_bio: shortBio.trim() || null,
        interests: selectedInterests,
        intent: intent.trim() || null,
        photo_url: photoUrl,
        updated_at: new Date().toISOString(),
      }, { onConflict: "id" });

      if (error) throw error;

      // Mark onboarding complete
      localStorage.setItem("radius-onboarded", "true");
      toast.success("You're all set! 🎉");
      navigate("/nearby");
    } catch (err) {
      toast.error(getUserFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("radius-onboarded", "true");
    navigate("/nearby");
  };

  const canProceed = step === 0 ? displayName.trim().length > 0 : true;

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -80 : 80, opacity: 0 }),
  };

  const [direction, setDirection] = useState(1);

  const goNext = () => { setDirection(1); setStep(s => Math.min(s + 1, TOTAL_STEPS - 1)); };
  const goBack = () => { setDirection(-1); setStep(s => Math.max(s - 1, 0)); };

  return (
    <MobileLayout>
      <div className="px-5 py-6 max-w-lg mx-auto min-h-[calc(100dvh-var(--nav-height))] flex flex-col">
        {/* Header */}
        <div className="text-center mb-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">Set Up Your Radius</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {step === 0 && "Let people know who you are"}
            {step === 1 && "What are you looking for?"}
            {step === 2 && "Control what others see"}
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === step ? "w-8 bg-primary" : i < step ? "w-4 bg-primary/40" : "w-4 bg-border"
              )}
            />
          ))}
        </div>

        {/* Steps */}
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="space-y-5"
            >
              {step === 0 && (
                <>
                  {/* Avatar upload */}
                  <div className="flex justify-center">
                    <label className="relative cursor-pointer group">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoUpload}
                        disabled={uploadingPhoto}
                      />
                      <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center overflow-hidden group-hover:border-primary/40 transition-colors">
                        {photoUrl ? (
                          <img src={photoUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-8 h-8 text-primary" />
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        {uploadingPhoto ? (
                          <div className="w-3.5 h-3.5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Camera className="w-3.5 h-3.5" />
                        )}
                      </div>
                    </label>
                  </div>

                  <MobileCard className="space-y-4">
                    <MobileInput
                      label="Display Name *"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value.slice(0, 50))}
                      placeholder="How should people see you?"
                      maxLength={50}
                    />
                    <MobileInput
                      label="Short Bio"
                      value={shortBio}
                      onChange={(e) => setShortBio(e.target.value.slice(0, 160))}
                      placeholder="Designer at Figma · Coffee obsessed"
                      maxLength={160}
                    />
                  </MobileCard>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground px-1">
                      Interests <span className="text-muted-foreground font-normal">(pick up to 8)</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_SUGGESTIONS.map(interest => (
                        <Chip
                          key={interest}
                          variant={selectedInterests.includes(interest) ? "primary" : "muted"}
                          selected={selectedInterests.includes(interest)}
                          onClick={() => toggleInterest(interest)}
                        >
                          {interest}
                        </Chip>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <MobileCard className="p-5">
                  <IntentSelector value={intent} onChange={setIntent} />
                  <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
                    Your intent is shown on your profile card and helps match you with like-minded people nearby. You can change it anytime.
                  </p>
                </MobileCard>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <MobileCard className="p-4 flex items-start gap-3">
                    <Shield className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      You're always in control. Toggle what others can see when you're nearby. You can update these anytime from Settings.
                    </p>
                  </MobileCard>

                  <MobileToggle
                    checked={showPhoto}
                    onChange={setShowPhoto}
                    label="Show Photo"
                    description="Display your profile picture on your card"
                  />
                  <MobileToggle
                    checked={showBio}
                    onChange={setShowBio}
                    label="Show Bio"
                    description="Share your short bio with nearby people"
                  />
                  <MobileToggle
                    checked={showInterests}
                    onChange={setShowInterests}
                    label="Show Interests"
                    description="Display your interest tags for better matches"
                  />

                  {/* Preview card */}
                  <MobileCard variant="elevated" className="p-4 mt-4">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Preview — How you'll appear</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        {showPhoto ? <User className="w-5 h-5 text-primary" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">{displayName || "Your Name"}</p>
                        {showBio && shortBio && <p className="text-xs text-muted-foreground truncate">{shortBio}</p>}
                      </div>
                    </div>
                    {showInterests && selectedInterests.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {selectedInterests.slice(0, 4).map(i => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{i}</span>
                        ))}
                        {selectedInterests.length > 4 && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">+{selectedInterests.length - 4}</span>
                        )}
                      </div>
                    )}
                    {intent && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <Target className="w-3 h-3 text-primary" />
                        <span className="text-xs text-primary font-medium truncate">{intent}</span>
                      </div>
                    )}
                  </MobileCard>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation buttons */}
        <div className="pt-6 space-y-3">
          <div className="flex gap-3">
            {step > 0 && (
              <MobileButton variant="outline" size="lg" className="flex-shrink-0" onClick={goBack}>
                <ChevronLeft className="w-5 h-5" />
              </MobileButton>
            )}
            {step < TOTAL_STEPS - 1 ? (
              <MobileButton
                variant="primary"
                size="lg"
                className="flex-1"
                onClick={goNext}
                disabled={!canProceed}
              >
                Continue
                <ChevronRight className="w-5 h-5" />
              </MobileButton>
            ) : (
              <MobileButton
                variant="primary"
                size="lg"
                className="flex-1"
                onClick={handleSave}
                loading={saving}
              >
                <Check className="w-5 h-5" />
                Activate My Radius
              </MobileButton>
            )}
          </div>
          <button
            onClick={handleSkip}
            className="w-full text-center text-sm text-muted-foreground py-2 active:opacity-70 transition-opacity"
          >
            Skip for now
          </button>
        </div>
      </div>
    </MobileLayout>
  );
}
