import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileCard } from "@/components/ui/MobileCard";
import { Shield, Users, Sparkles, ChevronRight, Radio, Eye, Lock, Zap } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: "Consent First",
      description: "Explicit opt-in at check-in. No surprise tracking.",
    },
    {
      icon: Radio,
      title: "Proximity Discovery",
      description: "See people within 15-30 feet. Real connections.",
    },
    {
      icon: Eye,
      title: "Privacy Controls",
      description: "Show what you want, hide what you don't.",
    },
    {
      icon: Zap,
      title: "Ephemeral Data",
      description: "Auto-delete 24 hours after. No permanent traces.",
    },
    {
      icon: Users,
      title: "Conversation Starters",
      description: "Smart icebreakers based on shared interests.",
    },
    {
      icon: Lock,
      title: "Safety First",
      description: "Block, ghost, respect mode. Multiple protections.",
    },
  ];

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

        {/* CTA Buttons */}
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

        {/* Features Grid */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-1">
            Why Radius
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {features.map((feature) => (
              <MobileCard
                key={feature.title}
                variant="elevated"
                className="animate-fade-up"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </MobileCard>
            ))}
          </div>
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
