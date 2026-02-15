import { cn } from "@/lib/utils";
import { Music, Utensils, Plane, Laptop, Dumbbell } from "lucide-react";

export interface RadarFilter {
  id: string;
  label: string;
  icon: React.ReactNode;
  matchInterests: string[];
}

export const RADAR_FILTERS: RadarFilter[] = [
  {
    id: "music",
    label: "Music",
    icon: <Music className="w-4 h-4" />,
    matchInterests: ["Music", "Jazz", "Vinyl", "Production", "Karaoke"],
  },
  {
    id: "foodies",
    label: "Foodies",
    icon: <Utensils className="w-4 h-4" />,
    matchInterests: ["Cooking", "Wine Tasting", "Fermentation", "Food Science", "Baking"],
  },
  {
    id: "travel",
    label: "Travel",
    icon: <Plane className="w-4 h-4" />,
    matchInterests: ["Travel", "Aviation", "Sailing"],
  },
  {
    id: "tech",
    label: "Tech",
    icon: <Laptop className="w-4 h-4" />,
    matchInterests: ["Tech", "Entrepreneurship", "Gaming", "Keyboards"],
  },
  {
    id: "active",
    label: "Active",
    icon: <Dumbbell className="w-4 h-4" />,
    matchInterests: ["Fitness", "Sports", "Yoga", "Rock Climbing", "Dance", "Coaching"],
  },
];

interface RadarFiltersProps {
  activeFilters: Set<string>;
  onToggle: (filterId: string) => void;
}

export function RadarFilters({ activeFilters, onToggle }: RadarFiltersProps) {
  return (
    <div className="flex justify-center gap-2 flex-wrap">
      {RADAR_FILTERS.map((filter) => {
        const isActive = activeFilters.has(filter.id);
        return (
          <button
            key={filter.id}
            onClick={() => onToggle(filter.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all active:scale-95",
              isActive
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-muted/60 text-muted-foreground border-border hover:bg-muted"
            )}
          >
            {filter.icon}
            <span>{filter.label}</span>
          </button>
        );
      })}
    </div>
  );
}
