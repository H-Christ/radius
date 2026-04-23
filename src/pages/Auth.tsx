import { useState, useEffect } from "react";
import { RadiusLogo } from "@/components/RadiusLogo";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileInput } from "@/components/ui/MobileInput";
import { MobileCard } from "@/components/ui/MobileCard";
import { ArrowLeft, Mail, Eye, EyeOff, User, Shield, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { getUserFriendlyError } from "@/lib/errorHandler";

export default function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [intent, setIntent] = useState("");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        if (event === "SIGNED_IN") {
          const provider = session.user.app_metadata?.provider;
          if (provider === "google") {
            await enrichProfileFromOAuth(session.user);
          }
        }
        // If the profile check fails (DB error, permission, network), default to
        // onboarding — it's the safer fallback; completing onboarding again is
        // benign, whereas landing on /events with an incomplete profile isn't.
        let isNew = true;
        try {
          isNew = await isNewProfile(session.user.id);
        } catch (err) {
          console.error("[Auth] isNewProfile check failed, defaulting to onboarding:", err);
        }
        navigate(isNew ? "/onboarding" : "/events");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  // A profile is "new" if it has no real content yet (default trigger inserts display_name='Guest')
  const isNewProfile = async (userId: string): Promise<boolean> => {
    const { data } = await supabase
      .from("profiles")
      .select("display_name, short_bio, interests, intent")
      .eq("id", userId)
      .maybeSingle();
    if (!data) return true;
    const hasName = data.display_name && data.display_name.trim() !== "" && data.display_name !== "Guest";
    const hasBio = !!data.short_bio?.trim();
    const hasInterests = (data.interests?.length ?? 0) > 0;
    const hasIntent = !!data.intent?.trim();
    return !(hasName && (hasBio || hasInterests || hasIntent));
  };

  const enrichProfileFromOAuth = async (user: any) => {
    try {
      const displayName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Guest";
      const avatarUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture;
      
      // Call the enrich-profile edge function
      const { data, error } = await supabase.functions.invoke("enrich-profile", {
        body: { displayName, email: user.email },
      });

      if (error) {
        console.error("Profile enrichment error:", error);
        return;
      }

      // Update the profile with enriched data
      // Use correct field names matching database schema: photo_url and short_bio
      const { error: updateError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          display_name: displayName,
          photo_url: avatarUrl,
          short_bio: data?.bio || null,
          interests: data?.interests || [],
          updated_at: new Date().toISOString(),
        }, { onConflict: "id" });

      if (updateError) {
        console.error("Profile update error:", updateError);
      } else {
        toast.success("Profile enriched with AI insights!");
      }
    } catch (err) {
      console.error("Error enriching profile:", err);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const { error } = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (error) throw error;
    } catch (error) {
      toast.error(getUserFriendlyError(error));
      setGoogleLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "signup") {
        const { error, data: signUpData } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName },
            emailRedirectTo: window.location.origin,
          },
        });
        // Save intent to profile if provided
        if (!error && signUpData?.user && intent.trim()) {
          await supabase.from("profiles").upsert({
            id: signUpData.user.id,
            display_name: displayName,
            intent: intent.trim().slice(0, 120),
            updated_at: new Date().toISOString(),
          }, { onConflict: "id" });
        }
        if (error) throw error;
        toast.success("Account created! Welcome to Radius.");
        // onAuthStateChange will route to /onboarding for new profiles
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success("Welcome back!");
        // onAuthStateChange will route based on profile completeness
      }
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  const [showEmailForm, setShowEmailForm] = useState(false);

  return (
    <MobileLayout showNav={false}>
      <div className="min-h-screen px-5 py-6 flex flex-col justify-center max-w-lg mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate("/")}
          className="absolute top-6 left-5 w-11 h-11 flex items-center justify-center rounded-xl bg-muted/50 active:scale-95 transition-transform touch-target"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Logo & Tagline */}
        <div className="text-center mb-10 animate-fade-up">
          <RadiusLogo size="xl" className="text-brand mb-2" />
          <p className="text-foreground/70 drop-shadow-sm">
            Connect instantly at your next event
          </p>
        </div>

        {/* Primary: Google Sign In */}
        <div className="animate-fade-up stagger-1">
          <MobileButton
            type="button"
            variant="primary"
            size="lg"
            className="w-full flex items-center justify-center gap-3 py-4 text-base"
            onClick={handleGoogleSignIn}
            loading={googleLoading}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </MobileButton>
        </div>

        {/* Secondary: Email option */}
        {!showEmailForm ? (
          <div className="mt-6 text-center animate-fade-up stagger-2">
            <button
              type="button"
              onClick={() => setShowEmailForm(true)}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Or use email instead
            </button>
          </div>
        ) : (
          <div className="mt-8 animate-fade-up">
            <MobileCard variant="elevated">
              <form onSubmit={handleAuth} className="space-y-4">
                {mode === "signup" && (
                  <>
                    <div className="relative">
                      <MobileInput
                        label="Display Name"
                        placeholder="How should we call you?"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        required
                      />
                      <User className="absolute right-4 top-10 w-5 h-5 text-muted-foreground pointer-events-none" />
                    </div>
                    <div className="relative">
                      <MobileInput
                        label="Intent (optional)"
                        placeholder="e.g., Networking, Finding collaborators"
                        value={intent}
                        onChange={(e) => setIntent(e.target.value.slice(0, 120))}
                        maxLength={120}
                      />
                      <Target className="absolute right-4 top-10 w-5 h-5 text-muted-foreground pointer-events-none" />
                    </div>
                  </>
                )}

                <div className="relative">
                  <MobileInput
                    label="Email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Mail className="absolute right-4 top-10 w-5 h-5 text-muted-foreground pointer-events-none" />
                </div>

                <div className="relative">
                  <MobileInput
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-10 w-5 h-5 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <MobileButton
                  type="submit"
                  variant="secondary"
                  size="lg"
                  className="w-full"
                  loading={loading}
                >
                  {mode === "signin" ? "Sign In" : "Create Account"}
                </MobileButton>
              </form>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                  className="text-sm text-primary font-medium active:opacity-70 transition-opacity"
                >
                  {mode === "signin"
                    ? "Need an account? Sign up"
                    : "Have an account? Sign in"}
                </button>
              </div>
            </MobileCard>
          </div>
        )}

        {/* Privacy Note */}
        <div className="mt-auto pt-8 text-center animate-fade-up stagger-3">
          <div className="inline-flex items-center gap-1.5 text-xs text-foreground/60 drop-shadow-sm">
            <Shield className="w-3 h-3" />
            <span>Consent-first · Data ephemeral · Event-scoped</span>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}