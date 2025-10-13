import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Users, Lock, Zap, Radio, Eye, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: "Consent First",
      description: "Explicit opt-in at check-in. No surprise tracking, ever.",
    },
    {
      icon: Radio,
      title: "Proximity Discovery",
      description: "See people within 15-30 feet. Real connections, not endless scrolling.",
    },
    {
      icon: Eye,
      title: "Privacy Controls",
      description: "Granular visibility settings. Show what you want, hide what you don't.",
    },
    {
      icon: Zap,
      title: "Ephemeral by Design",
      description: "Event-scoped data. Auto-delete 24 hours after. No permanent traces.",
    },
    {
      icon: Users,
      title: "Conversation Starters",
      description: "Smart icebreakers based on shared interests. Make meaningful connections.",
    },
    {
      icon: Lock,
      title: "Safety First",
      description: "Block, ghost, respect mode. Multiple layers of protection.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-primary shadow-glow mb-4">
            <Shield className="w-10 h-10 text-primary-foreground" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              Radius
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-foreground/90 max-w-2xl mx-auto leading-relaxed">
            Consent-first proximity networking for events. 
            Discover who's nearby, connect meaningfully, stay in control.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button
              size="lg"
              onClick={() => navigate("/auth")}
              className="bg-gradient-primary hover:shadow-glow transition-all text-lg px-8 py-6"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/auth")}
              className="border-border/50 text-lg px-8 py-6"
            >
              Sign In
            </Button>
          </div>

          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground pt-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success"></div>
              <span>Event-scoped</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success"></div>
              <span>Ephemeral data</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success"></div>
              <span>Privacy-first</span>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Built on Privacy-First Principles
            </h2>
            <p className="text-muted-foreground text-lg">
              Every feature designed with consent, safety, and ephemerality at its core
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={index}
                  className="bg-gradient-card border-border/50 hover:shadow-card transition-all"
                >
                  <CardContent className="p-6 space-y-3">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It Works
            </h2>
          </div>

          <div className="space-y-8">
            {[
              {
                step: "1",
                title: "Check In at Event Entry",
                description: "Scan QR code or NFC tag. Grant consent. Choose your visibility radius.",
              },
              {
                step: "2",
                title: "Discover Nearby Attendees",
                description: "See profiles of people within 15-30 feet. Filter by interests, relation, table.",
              },
              {
                step: "3",
                title: "Connect Meaningfully",
                description: "Get conversation starters. See mutual interests. Make real connections.",
              },
              {
                step: "4",
                title: "Stay in Control",
                description: "Adjust visibility. Block unwanted contacts. Revoke consent anytime. Auto-delete after event.",
              },
            ].map((item, index) => (
              <div key={index} className="flex gap-6 items-start">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-glow">
                  {item.step}
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16 pb-24">
        <Card className="max-w-4xl mx-auto bg-gradient-card border-border/50 shadow-card">
          <CardContent className="p-12 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Connect?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Join Radius and experience event networking that respects your privacy and puts you in control.
            </p>
            <Button
              size="lg"
              onClick={() => navigate("/auth")}
              className="bg-gradient-primary hover:shadow-glow transition-all text-lg px-8 py-6"
            >
              Create Free Account
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;
