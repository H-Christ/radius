import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { RadiusLogo } from "@/components/RadiusLogo";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileCard } from "@/components/ui/MobileCard";
import { BentoValueGrid } from "@/components/landing/BentoValueGrid";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Shield, Sparkles, ChevronRight, Radio, Crown, UserRound, Search } from "lucide-react";
import { useMemo, useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

function getGlowColors(hour: number) {
  if (hour >= 5 && hour < 7) return { outer: "hsl(35 75% 55%)", inner: "hsl(25 60% 50%)", shadow: "hsl(35 75% 55%)" };
  if (hour >= 7 && hour < 10) return { outer: "hsl(40 60% 65%)", inner: "hsl(200 60% 55%)", shadow: "hsl(40 60% 65%)" };
  if (hour >= 10 && hour < 16) return { outer: "hsl(45 50% 70%)", inner: "hsl(201 89% 50%)", shadow: "hsl(45 50% 70%)" };
  if (hour >= 16 && hour < 18) return { outer: "hsl(30 70% 55%)", inner: "hsl(20 60% 50%)", shadow: "hsl(30 70% 55%)" };
  if (hour >= 18 && hour < 20) return { outer: "hsl(15 65% 50%)", inner: "hsl(280 35% 45%)", shadow: "hsl(15 65% 50%)" };
  return { outer: "hsl(220 30% 45%)", inner: "hsl(230 25% 35%)", shadow: "hsl(220 30% 45%)" };
}

export default function Index() {
  const navigate = useNavigate();
  const hour = useMemo(() => new Date().getHours(), []);
  const glow = useMemo(() => getGlowColors(hour), [hour]);
  const isNight = hour >= 20 || hour < 5;
  const [radiusOn, setRadiusOn] = useState(false);

  const handleRadiusToggle = useCallback(async () => {
    const next = !radiusOn;
    setRadiusOn(next);
    if (next) {
      // Check if user is logged in and has a profile
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        // Not logged in — send to auth/profile creation
        setRadiusOn(false);
        navigate("/auth");
        return;
      }
      // Check if they have a profile set up
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, display_name")
        .eq("id", user.id)
        .maybeSingle();
      if (!profile) {
        // Logged in but no profile — send to auth to complete setup
        setRadiusOn(false);
        navigate("/auth");
        return;
      }
      // Has profile — proceed to standalone nearby
      setTimeout(() => navigate("/nearby"), 600);
    }
  }, [radiusOn, navigate]);

  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-8 max-w-lg mx-auto">
        {/* Hero Section */}
        <div className="text-center pt-6 animate-fade-up">
          <div className="relative inline-flex items-center justify-center w-20 h-20 mb-2 animate-[pulse_3s_ease-in-out_infinite]">
            <div className="absolute inset-0 rounded-full opacity-30 blur-xl scale-125" style={{ background: glow.outer }} />
            <div className="absolute inset-0 rounded-full opacity-20 blur-lg" style={{ background: glow.inner }} />
            <div className="absolute inset-0 rounded-full border-2 border-white/40" style={{ boxShadow: `0 0 30px 10px ${glow.shadow}40, inset 0 0 15px ${glow.inner}30` }} />
            <Shield className="w-10 h-10 text-white/90 absolute" strokeWidth={1.2} style={{ filter: `drop-shadow(0 0 6px ${glow.inner})` }} />
            <UserRound className="w-4 h-4 text-white/90 relative top-[1px]" strokeWidth={1.5} style={{ filter: `drop-shadow(0 0 4px ${glow.inner})` }} />
          </div>
          <div className="flex justify-center mt-10">
            <RadiusLogo size="xl" className={isNight ? "text-white" : "text-brand"} />
          </div>
          <p className="text-foreground/70 text-base leading-relaxed px-4 drop-shadow-sm mt-1">
            Consent-first proximity networking.
          </p>
        </div>

        {/* Trust Badges */}
        <div className="flex items-center justify-center gap-4 flex-wrap text-xs animate-fade-up stagger-1">
          <div className="flex items-center gap-1.5 bg-white/25 text-white px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span className="font-semibold text-sm tracking-wide">Event-scoped</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/25 text-white px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span className="font-semibold text-sm tracking-wide">Ephemeral</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/25 text-white px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span className="font-semibold text-sm tracking-wide">Privacy-first</span>
          </div>
        </div>

        {/* Bento Value Grid Section */}
        <BentoValueGrid isNight={isNight} />

        {/* How It Works Section */}
        <HowItWorks isNight={isNight} />

        <div className="space-y-3 animate-fade-up stagger-2">
          <div className="grid grid-cols-2 gap-3">
            <div
              className={cn(
                "w-full flex flex-col items-center justify-center gap-2 h-auto py-4 rounded-xl touch-target active:scale-[0.97] transition-all duration-200 cursor-pointer",
                radiusOn
                  ? "bg-card border border-border"
                  : "bg-charcoal border border-charcoal"
              )}
              onClick={handleRadiusToggle}
            >
              {/* Mini On/Off pill toggle */}
              <div className={cn(
                "inline-flex items-center rounded-full p-0.5 transition-all duration-200",
                radiusOn ? "bg-muted/60 border border-border/50" : "bg-white/10 border border-white/15"
              )}>
                <span
                  className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-all duration-200",
                    radiusOn
                      ? "bg-foreground text-background shadow-sm"
                      : "text-white/50"
                  )}
                >
                  On
                </span>
                <span
                  className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-all duration-200",
                    !radiusOn
                      ? "bg-charcoal-foreground text-charcoal shadow-sm"
                      : "text-muted-foreground"
                  )}
                >
                  Off
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className={cn("text-sm font-semibold", radiusOn ? "text-foreground" : "text-charcoal-foreground")}>See Your</span>
                <RadiusLogo size="sm" className={cn("translate-y-[3px] !text-xl", radiusOn ? "text-foreground" : "text-charcoal-foreground")} />
              </div>
            </div>
            <MobileButton
              variant="outline"
              size="lg"
              className="w-full flex-col gap-1 h-auto py-4"
              onClick={() => navigate("/host")}
            >
              <Crown className="w-6 h-6" />
              <span className="text-sm font-semibold">I'm Hosting</span>
            </MobileButton>
          </div>
          <MobileButton
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => navigate("/events")}
          >
            <Search className="w-4 h-4" />
            Search Events
          </MobileButton>
        </div>


        {/* Bottom CTA */}
        <MobileCard variant="elevated" className={cn("text-center py-6", isNight && "!bg-white/10 !border-white/15")}>
          <Sparkles className="w-6 h-6 text-primary mx-auto mb-3" />
          <h3 className={cn("font-semibold text-lg mb-2", isNight ? "text-white" : "text-foreground")}>Ready to Connect?</h3>
          <p className={cn("text-sm mb-4 px-4", isNight ? "text-white/70" : "text-muted-foreground")}>
            Join Radius and experience event networking that respects your privacy.
          </p>
          <div className="flex justify-center">
            <MobileButton
              variant="primary"
              onClick={() => navigate("/auth")}
            >
              Get Started Free
            </MobileButton>
          </div>
        </MobileCard>
      </div>
    </MobileLayout>
  );
}
