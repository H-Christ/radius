import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { RadiusLogo } from "@/components/RadiusLogo";
import { RadiusToggleButton } from "@/components/nearby/RadiusToggleButton";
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
  const [showRipple, setShowRipple] = useState(false);

  const handleRadiusToggle = useCallback(async () => {
    const next = !radiusOn;
    if (next) {
      setShowRipple(true);
      setTimeout(() => setShowRipple(false), 900);
    }
    setRadiusOn(next);
    if (next) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setRadiusOn(false);
        navigate("/auth");
        return;
      }
      const onboarded = localStorage.getItem("radius-onboarded");
      if (!onboarded) {
        setRadiusOn(false);
        navigate("/onboarding");
        return;
      }
      setTimeout(() => navigate("/nearby"), 600);
    }
  }, [radiusOn, navigate]);

  return (
    <>
      {/* Full-screen heavenly ripple — rendered outside MobileLayout to avoid transform clipping */}
      {showRipple && (
        <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden">
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: '200vmax',
              height: '200vmax',
              background: 'radial-gradient(circle, hsla(201,89%,50%,0.18) 0%, hsla(201,89%,50%,0.06) 30%, transparent 60%)',
              animation: 'ripple-expand 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(120deg, transparent 20%, hsla(0,0%,100%,0.25) 40%, hsla(201,89%,80%,0.15) 50%, hsla(0,0%,100%,0.25) 60%, transparent 80%)',
              animation: 'shimmer-sweep 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/20"
            style={{
              animation: 'ring-expand 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
        </div>
      )}
      <MobileLayout>
      <div className="px-5 py-6 space-y-8 max-w-lg mx-auto">
        {/* Radius Toggle - above hero */}
        <div className="pt-2 animate-fade-up">
          <RadiusToggleButton
            radiusOn={radiusOn}
            onToggle={handleRadiusToggle}
          />
        </div>

        {/* Hero Section */}
        <div className="text-center pt-2 animate-fade-up">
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

        <div className="space-y-5 animate-fade-up stagger-2">
          <RadiusToggleButton
            radiusOn={radiusOn}
            onToggle={handleRadiusToggle}
          />
          <div className="grid grid-cols-2 gap-3">
            <MobileButton
              variant="outline"
              size="lg"
              className="w-full flex-col gap-1.5 h-auto py-4 border-2 border-primary/30 bg-gradient-to-b from-white to-slate-100 text-foreground active:translate-y-[2px] active:shadow-[0_1px_0_0_hsl(var(--primary)/0.4)] transition-all"
              style={{ boxShadow: '0 3px 0 0 hsl(var(--primary) / 0.35), 0 4px 10px -2px hsl(var(--primary) / 0.15)' }}
              onClick={() => navigate("/host")}
            >
              <Crown className="w-6 h-6 text-primary" />
              <span className="text-sm font-bold tracking-wide">I'm Hosting</span>
            </MobileButton>
            <MobileButton
              variant="outline"
              size="lg"
              className="w-full flex-col gap-1.5 h-auto py-4 border-2 border-primary/30 bg-gradient-to-b from-white to-slate-100 text-foreground active:translate-y-[2px] active:shadow-[0_1px_0_0_hsl(var(--primary)/0.4)] transition-all"
              style={{ boxShadow: '0 3px 0 0 hsl(var(--primary) / 0.35), 0 4px 10px -2px hsl(var(--primary) / 0.15)' }}
              onClick={() => navigate("/events")}
            >
              <Search className="w-6 h-6 text-primary" />
              <span className="text-sm font-bold tracking-wide">Search Events</span>
            </MobileButton>
          </div>
        </div>

        {/* How It Works Section */}
        <HowItWorks isNight={isNight} />

        {/* Bento Value Grid Section */}
        <BentoValueGrid isNight={isNight} />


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
    </>
  );
}
