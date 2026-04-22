import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { MobileButton } from "@/components/ui/MobileButton";
import { RadiusLogo } from "@/components/RadiusLogo";
import { SkyBackground } from "@/components/SkyBackground";

// Three demo users shown on the radar and in the corresponding list so a
// first-time visitor can see both views of the same people.
const DEMO_USERS = [
  {
    id: "d1",
    name: "Sarah C",
    title: "Product Designer · Stripe",
    bio: "Designing systems that help small teams ship faster.",
    tags: ["Design", "Startups", "Systems"],
    intent: "Open to mentoring",
    angle: 40,
    distance: 0.55,
    color: "hsl(var(--primary))",
  },
  {
    id: "d2",
    name: "Marcus J",
    title: "ML Engineer · Anthropic",
    bio: "Research on alignment and tool-use in frontier models.",
    tags: ["AI", "Research", "LLMs"],
    intent: "Looking to connect with builders",
    angle: 160,
    distance: 0.35,
    color: "hsl(var(--success))",
  },
  {
    id: "d3",
    name: "Priya P",
    title: "Founder · Loom",
    bio: "Building async-first tools for distributed teams.",
    tags: ["Building", "Hiring", "SaaS"],
    intent: "Hiring designers & engineers",
    angle: 275,
    distance: 0.45,
    color: "hsl(var(--warning))",
  },
];

function DemoRadar() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-label="Demo radar">
      {/* Concentric rings */}
      <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--foreground))" strokeOpacity="0.12" strokeWidth="0.4" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="hsl(var(--foreground))" strokeOpacity="0.09" strokeWidth="0.3" />
      <circle cx="50" cy="50" r="15" fill="none" stroke="hsl(var(--foreground))" strokeOpacity="0.07" strokeWidth="0.3" />
      {/* Crosshair */}
      <line x1="50" y1="5" x2="50" y2="95" stroke="hsl(var(--foreground))" strokeOpacity="0.08" strokeWidth="0.2" />
      <line x1="5" y1="50" x2="95" y2="50" stroke="hsl(var(--foreground))" strokeOpacity="0.08" strokeWidth="0.2" />
      {/* Center (you) — matches the in-app radar: pulsing ring + person silhouette */}
      <circle cx="50" cy="50" r="5.5" fill="none" stroke="hsl(var(--primary))" strokeOpacity="0.4" strokeWidth="0.5">
        <animate attributeName="r" values="5.5;7;5.5" dur="3s" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="0.4;0.15;0.4" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="50" cy="50" r="4.5" fill="hsl(var(--primary))" />
      <circle cx="50" cy="48.2" r="1.4" fill="hsl(var(--primary-foreground))" />
      <path d="M 47.2 53.2 Q 47.2 50.6 50 50.6 Q 52.8 50.6 52.8 53.2" fill="hsl(var(--primary-foreground))" />
      {/* Demo users */}
      {DEMO_USERS.map((u) => {
        const radians = (u.angle - 90) * (Math.PI / 180);
        const maxRadius = 42;
        const x = 50 + Math.cos(radians) * u.distance * maxRadius;
        const y = 50 + Math.sin(radians) * u.distance * maxRadius;
        return (
          <g key={u.id}>
            <circle cx={x} cy={y} r="3.5" fill={u.color} fillOpacity="0.2">
              <animate attributeName="r" values="3;5;3" dur="3s" repeatCount="indefinite" />
            </circle>
            <circle cx={x} cy={y} r="1.8" fill={u.color} />
            <text
              x={x}
              y={y - 4}
              textAnchor="middle"
              fontSize="2.4"
              fontWeight="600"
              fill={u.color}
              className="select-none"
              style={{ fontFamily: "system-ui, sans-serif" }}
            >
              {u.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function DemoProfileCard({ user }: { user: (typeof DEMO_USERS)[number] }) {
  const feet = Math.round(user.distance * 30);
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  return (
    <div className="rounded-lg border border-border bg-card/70 backdrop-blur-sm px-2.5 py-1.5">
      <div className="flex items-center gap-2.5">
        <div
          className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-semibold"
          style={{
            backgroundColor: `color-mix(in srgb, ${user.color} 15%, transparent)`,
            color: user.color,
            boxShadow: `inset 0 0 0 2px ${user.color}`,
          }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-semibold text-foreground truncate">{user.name}</span>
            <span className="ml-auto text-[9px] font-mono text-muted-foreground flex-shrink-0">~{feet}ft</span>
          </div>
          <div className="text-[10px] text-muted-foreground truncate leading-tight">{user.title}</div>
        </div>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
        {user.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="text-[9px] px-1.5 py-0 rounded bg-muted/60 text-foreground/70 font-medium leading-[1.5]"
          >
            {tag}
          </span>
        ))}
        <div className="flex items-center gap-1 ml-auto min-w-0">
          <Sparkles className="w-2.5 h-2.5 flex-shrink-0" style={{ color: user.color }} />
          <span className="text-[9px] text-foreground/70 truncate">{user.intent}</span>
        </div>
      </div>
    </div>
  );
}

export default function SplashLanding() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen">
      <SkyBackground />

      <div className="relative z-10 flex flex-col px-4 pt-10 pb-4 max-w-lg mx-auto w-full">
        {/* Logo + tagline */}
        <div className="text-center mb-[4.5rem]">
          <RadiusLogo size="2xl" />
          <p className="-mt-3 text-base text-muted-foreground tracking-wide">
            See who's in your radius
          </p>
        </div>

        {/* Demo: radar + list side-by-side (radar fills the list column height; SVG slices to crop) */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-border bg-card/50 backdrop-blur-sm p-2 overflow-hidden">
            <DemoRadar />
          </div>
          <div className="flex flex-col gap-1.5">
            {DEMO_USERS.map((u) => (
              <DemoProfileCard key={u.id} user={u} />
            ))}
          </div>
        </div>

        {/* Login / Register buttons */}
        <div className="space-y-3 mt-10">
          <MobileButton
            size="lg"
            className="w-full"
            onClick={() => navigate("/auth")}
          >
            Log in
          </MobileButton>
          <MobileButton
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => navigate("/auth?mode=signup")}
          >
            Register
          </MobileButton>
        </div>
      </div>
    </div>
  );
}
