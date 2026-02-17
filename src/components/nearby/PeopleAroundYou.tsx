import { useMemo } from "react";
import { Chip } from "@/components/ui/Chip";
import { MobileCard } from "@/components/ui/MobileCard";
import { Users, Sparkles, Zap } from "lucide-react";
import { useConnectionScores, scoreToColor } from "@/hooks/use-connection-scores";

interface NearbyPerson {
  id: string;
  distance?: number;
  profiles: {
    display_name: string;
    short_bio: string | null;
    interests: string[];
    intent: string | null;
    photo_url: string | null;
  };
}

interface PeopleAroundYouProps {
  people: NearbyPerson[];
  radiusOn: boolean;
}

export function PeopleAroundYou({ people, radiusOn }: PeopleAroundYouProps) {
  const connectionScores = useConnectionScores(people as any[]);

  const sortedPeople = useMemo(() => {
    return [...people].sort((a, b) => {
      const scoreA = connectionScores.get(a.id)?.score ?? 0;
      const scoreB = connectionScores.get(b.id)?.score ?? 0;
      return scoreB - scoreA;
    });
  }, [people, connectionScores]);

  if (!radiusOn) {
    return (
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground/70 uppercase tracking-wider drop-shadow-sm">
          People Around You
        </h2>
        <MobileCard className="text-center py-8">
          <Users className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <h3 className="font-semibold mb-1">Radius is Off</h3>
          <p className="text-sm text-muted-foreground">
            Turn on Radius to discover people nearby
          </p>
        </MobileCard>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground/70 uppercase tracking-wider drop-shadow-sm">
            People Around You
          </h2>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/5 border border-primary/10">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
            </span>
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest animate-pulse">Scanning</span>
          </div>
        </div>
        <Chip variant="primary" size="sm">
          <span className="flex items-center gap-1">
            {people.length} nearby
          </span>
        </Chip>
      </div>

      <div className="space-y-2.5">
        {sortedPeople.slice(0, 8).map((person) => {
          const sparkScore = connectionScores.get(person.id);
          const distanceFt = person.distance != null ? Math.round(person.distance * 30) : null;

          return (
            <MobileCard
              key={person.id}
              className="cursor-pointer active:scale-[0.98] transition-transform !p-0 overflow-hidden"
            >
              <div className="flex items-stretch">
                {/* Vertical distance meter — left edge */}
                {distanceFt != null && (
                  <div className="flex flex-col-reverse gap-[1.5px] py-3 px-[4px] w-[12px] flex-shrink-0 items-center">
                    {Array.from({ length: 30 }, (_, i) => {
                      const barsLit = 30 - (distanceFt || 0);
                      const lit = i < barsLit;
                      const t = i / 29;
                      return (
                        <div
                          key={i}
                          className="rounded-full"
                          style={{
                            width: 2.5,
                            height: 2.5,
                            backgroundColor: lit
                              ? `hsl(${270 + t * 30}, ${55 + t * 15}%, ${65 + t * 10}%)`
                              : `hsl(var(--muted))`,
                            opacity: lit ? 0.9 : 0.15,
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                <div className="flex items-start gap-3 p-4 flex-1 min-w-0">
                {/* Avatar + Distance */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">
                      {person.profiles.display_name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                  </div>
                  {distanceFt != null && (
                    <span className="text-[10px] font-semibold text-muted-foreground">
                      ~{distanceFt}ft
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm truncate">
                      {person.profiles.display_name}
                    </h3>
                    {person.profiles.intent && (
                      <Chip variant="muted" size="sm">
                        <span className="flex items-center gap-1 text-xs">
                          <Sparkles className="w-3 h-3" />
                          {person.profiles.intent}
                        </span>
                      </Chip>
                    )}
                  </div>

                  {person.profiles.short_bio && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {person.profiles.short_bio}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-1.5">
                    {person.profiles.interests.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {person.profiles.interests.slice(0, 3).map((interest) => (
                          <span
                            key={interest}
                            className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    )}
                    {sparkScore && (
                      <div
                        className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm ml-auto"
                        style={{ backgroundColor: sparkScore.color }}
                        title={`Spark Score: ${sparkScore.score}`}
                      >
                        <Zap className="w-2.5 h-2.5" />
                        <span>{sparkScore.score}</span>
                      </div>
                    )}
                  </div>
                </div>
                </div>
              </div>
            </MobileCard>
          );
        })}
      </div>
    </div>
  );
}
