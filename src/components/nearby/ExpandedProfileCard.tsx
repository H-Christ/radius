import { Briefcase, Link2, Star, MessageCircle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProfileSection } from "@/data/simulatedNearby";

interface ExpandedProfileCardProps {
  sections: ProfileSection[];
  className?: string;
}

const sectionIcons = {
  briefcase: Briefcase,
  link: Link2,
  star: Star,
  message: MessageCircle,
  zap: Zap,
} as const;

const sectionColors = {
  briefcase: "text-primary",
  link: "text-success",
  star: "text-warning",
  message: "text-accent-foreground",
  zap: "text-destructive",
} as const;

export function ExpandedProfileCard({ sections, className }: ExpandedProfileCardProps) {
  return (
    <div className={cn("rounded-lg border border-border bg-muted/30 overflow-hidden divide-y divide-border", className)}>
      {sections.map((section, i) => {
        const iconKey = section.icon || "zap";
        const Icon = sectionIcons[iconKey];
        const color = sectionColors[iconKey];

        return (
          <div key={i} className="flex gap-3 px-3 py-2.5">
            <div className={cn("mt-0.5 flex-shrink-0", color)}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground font-mono mb-0.5">
                {section.label}
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {section.value}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
