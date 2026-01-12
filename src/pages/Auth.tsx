import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileInput } from "@/components/ui/MobileInput";
import { MobileCard } from "@/components/ui/MobileCard";
import { ArrowLeft, Mail, Eye, EyeOff, User, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        navigate("/events");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName },
          },
        });
        if (error) throw error;
        toast.success("Account created! Welcome to Radius.");
        navigate("/events");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success("Welcome back!");
        navigate("/events");
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobileLayout showNav={false}>
      <div className="min-h-screen px-5 py-6 flex flex-col max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate("/")}
            className="w-11 h-11 flex items-center justify-center rounded-xl bg-muted/50 active:scale-95 transition-transform touch-target"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-semibold font-display">
            {mode === "signin" ? "Welcome Back" : "Create Account"}
          </h1>
        </div>

        {/* Logo */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-card border border-primary/30 mb-3 animate-pulse-glow">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold font-display text-gradient">Radius</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Consent-first networking
          </p>
        </div>

        {/* Form */}
        <MobileCard variant="elevated" className="flex-1 animate-fade-up stagger-1">
          <form onSubmit={handleAuth} className="space-y-5">
            {mode === "signup" && (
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
              variant="primary"
              size="lg"
              className="w-full mt-6"
              loading={loading}
            >
              {mode === "signin" ? "Sign In" : "Create Account"}
            </MobileButton>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="text-primary font-medium active:opacity-70 transition-opacity touch-target"
            >
              {mode === "signin"
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </MobileCard>

        {/* Privacy Note */}
        <div className="mt-6 text-center animate-fade-up stagger-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Shield className="w-3 h-3" />
            <span>Consent required · Data ephemeral · Event-scoped</span>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
