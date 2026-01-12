import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileCard } from "@/components/ui/MobileCard";
import { BentoValueGrid } from "@/components/landing/BentoValueGrid";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Shield, Sparkles, ChevronRight } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();


  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-8 max-w-lg mx-auto">
        {/* Hero Section */}
        <div className="text-center space-y-4 pt-6 animate-fade-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-card border border-primary/30 mb-2 animate-pulse-glow">
            <Shield className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold font-display text-gradient">
            Radius
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed px-4">
            Consent-first proximity networking for events
          </p>
        </div>

        {/* Trust Badges */}
        <div className="flex items-center justify-center gap-4 flex-wrap text-xs text-muted-foreground animate-fade-up stagger-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-success" />
            <span>Event-scoped</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-success" />
            <span>Ephemeral</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-success" />
            <span>Privacy-first</span>
          </div>
        </div>

        {/* Bento Value Grid Section */}
        <BentoValueGrid />

        {/* How It Works Section */}
        <HowItWorks />

        <div className="space-y-3 animate-fade-up stagger-2">
          <MobileButton
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => navigate("/events")}
          >
            Find Your Event
            <ChevronRight className="w-5 h-5" />
          </MobileButton>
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
        <MobileCard variant="glass" className="text-center py-6">
          <Sparkles className="w-8 h-8 text-accent mx-auto mb-3" />
          <h3 className="font-semibold text-lg mb-2">Ready to Connect?</h3>
          <p className="text-sm text-muted-foreground mb-4 px-4">
            Join Radius and experience event networking that respects your privacy.
          </p>
          <div className="flex justify-center">
            <MobileButton
              variant="accent"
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
