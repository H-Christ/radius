import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileCard } from "@/components/ui/MobileCard";
import { BentoValueGrid } from "@/components/landing/BentoValueGrid";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Shield, Sparkles, ChevronRight, Radio, Crown, UserRound } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();


  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-8 max-w-lg mx-auto">
        {/* Hero Section */}
        <div className="text-center space-y-4 pt-6 animate-fade-up">
          <div className="relative inline-flex items-center justify-center w-20 h-20 mb-2 animate-[pulse_3s_ease-in-out_infinite]">
            {/* Warm glow behind */}
            <div className="absolute inset-0 rounded-full bg-[hsl(35_80%_60%)] opacity-30 blur-xl scale-125" />
            <div className="absolute inset-0 rounded-full bg-[hsl(201_89%_40%)] opacity-20 blur-lg" />
            {/* Ring */}
            <div className="absolute inset-0 rounded-full border-2 border-white/40 shadow-[0_0_30px_10px_hsl(35_80%_60%/0.25),inset_0_0_15px_hsl(201_89%_50%/0.15)]" />
            <Shield className="w-10 h-10 text-white/90 absolute drop-shadow-[0_0_6px_hsl(201_89%_50%/0.6)]" strokeWidth={1.2} />
            <UserRound className="w-4 h-4 text-white/90 relative top-[1px] drop-shadow-[0_0_4px_hsl(201_89%_50%/0.5)]" strokeWidth={1.5} />
          </div>
          <h1 className="text-5xl font-normal text-brand font-serif">
            Radius
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed px-4">
            Consent-first proximity networking for events
          </p>
        </div>

        {/* Trust Badges */}
        <div className="flex items-center justify-center gap-4 flex-wrap text-xs text-muted-foreground animate-fade-up stagger-1">
          <div className="flex items-center gap-1.5 bg-success/20 text-white px-3 py-1.5 rounded-full backdrop-blur-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span className="font-semibold text-sm tracking-wide">Event-scoped</span>
          </div>
          <div className="flex items-center gap-1.5 bg-success/20 text-white px-3 py-1.5 rounded-full backdrop-blur-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span className="font-semibold text-sm tracking-wide">Ephemeral</span>
          </div>
          <div className="flex items-center gap-1.5 bg-success/20 text-white px-3 py-1.5 rounded-full backdrop-blur-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span className="font-semibold text-sm tracking-wide">Privacy-first</span>
          </div>
        </div>

        {/* Bento Value Grid Section */}
        <BentoValueGrid />

        {/* How It Works Section */}
        <HowItWorks />

        <div className="space-y-3 animate-fade-up stagger-2">
          <div className="grid grid-cols-2 gap-3">
            <MobileButton
              variant="primary"
              size="lg"
              className="w-full flex-col gap-1 h-auto py-4"
              onClick={() => navigate("/events")}
            >
              <Radio className="w-6 h-6" />
              <span className="text-sm font-semibold">See Your Radius</span>
            </MobileButton>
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
            onClick={() => navigate("/auth")}
          >
            Sign In
          </MobileButton>
        </div>


        {/* Bottom CTA */}
        <MobileCard variant="elevated" className="text-center py-6">
          <Sparkles className="w-6 h-6 text-primary mx-auto mb-3" />
          <h3 className="font-semibold text-lg mb-2 text-foreground">Ready to Connect?</h3>
          <p className="text-sm text-muted-foreground mb-4 px-4">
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
