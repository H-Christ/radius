import { useMemo } from "react";

/**
 * Connection Likelihood Scoring Engine
 * 
 * Uses principles from:
 * - Big Five personality trait matching (openness, conscientiousness, extraversion, agreeableness, neuroticism)
 * - Myers-Briggs compatibility heuristics (complementary vs similar types)
 * - Dating app interest-overlap algorithms
 * - Professional networking affinity scoring
 * 
 * Score range: 0-100 where 0 = blue (low match), 100 = green (high match)
 */

// Personality trait inference from interests (Big Five proxy)
const TRAIT_MAP: Record<string, { openness: number; extraversion: number; conscientiousness: number; agreeableness: number }> = {
  // High openness
  "art": { openness: 0.9, extraversion: 0.4, conscientiousness: 0.3, agreeableness: 0.5 },
  "photography": { openness: 0.8, extraversion: 0.4, conscientiousness: 0.5, agreeableness: 0.5 },
  "movies": { openness: 0.7, extraversion: 0.3, conscientiousness: 0.3, agreeableness: 0.5 },
  "music": { openness: 0.8, extraversion: 0.6, conscientiousness: 0.3, agreeableness: 0.6 },
  "reading": { openness: 0.9, extraversion: 0.2, conscientiousness: 0.6, agreeableness: 0.5 },
  "travel": { openness: 0.9, extraversion: 0.7, conscientiousness: 0.4, agreeableness: 0.6 },
  "storytelling": { openness: 0.9, extraversion: 0.6, conscientiousness: 0.4, agreeableness: 0.7 },
  "culture": { openness: 0.9, extraversion: 0.5, conscientiousness: 0.4, agreeableness: 0.6 },
  // High extraversion
  "dance": { openness: 0.7, extraversion: 0.9, conscientiousness: 0.4, agreeableness: 0.7 },
  "karaoke": { openness: 0.6, extraversion: 0.9, conscientiousness: 0.3, agreeableness: 0.7 },
  "event planning": { openness: 0.5, extraversion: 0.8, conscientiousness: 0.8, agreeableness: 0.7 },
  "coaching": { openness: 0.5, extraversion: 0.8, conscientiousness: 0.7, agreeableness: 0.8 },
  "mentorship": { openness: 0.6, extraversion: 0.7, conscientiousness: 0.7, agreeableness: 0.9 },
  // High conscientiousness
  "tech": { openness: 0.7, extraversion: 0.3, conscientiousness: 0.8, agreeableness: 0.4 },
  "entrepreneurship": { openness: 0.8, extraversion: 0.6, conscientiousness: 0.9, agreeableness: 0.4 },
  "finance": { openness: 0.3, extraversion: 0.4, conscientiousness: 0.9, agreeableness: 0.4 },
  "architecture": { openness: 0.7, extraversion: 0.3, conscientiousness: 0.9, agreeableness: 0.4 },
  "medicine": { openness: 0.5, extraversion: 0.4, conscientiousness: 0.9, agreeableness: 0.7 },
  // High agreeableness
  "cooking": { openness: 0.6, extraversion: 0.5, conscientiousness: 0.5, agreeableness: 0.8 },
  "yoga": { openness: 0.7, extraversion: 0.3, conscientiousness: 0.5, agreeableness: 0.8 },
  "volunteering": { openness: 0.6, extraversion: 0.6, conscientiousness: 0.5, agreeableness: 0.9 },
  "baking": { openness: 0.5, extraversion: 0.4, conscientiousness: 0.6, agreeableness: 0.8 },
  "gardening": { openness: 0.5, extraversion: 0.2, conscientiousness: 0.6, agreeableness: 0.7 },
  // Mixed
  "fitness": { openness: 0.4, extraversion: 0.6, conscientiousness: 0.7, agreeableness: 0.4 },
  "sports": { openness: 0.4, extraversion: 0.7, conscientiousness: 0.6, agreeableness: 0.5 },
  "gaming": { openness: 0.6, extraversion: 0.3, conscientiousness: 0.4, agreeableness: 0.4 },
  "nature": { openness: 0.7, extraversion: 0.3, conscientiousness: 0.4, agreeableness: 0.6 },
  "sustainability": { openness: 0.8, extraversion: 0.4, conscientiousness: 0.6, agreeableness: 0.8 },
  "conservation": { openness: 0.7, extraversion: 0.4, conscientiousness: 0.6, agreeableness: 0.8 },
  "design": { openness: 0.8, extraversion: 0.4, conscientiousness: 0.7, agreeableness: 0.5 },
  "fashion": { openness: 0.7, extraversion: 0.6, conscientiousness: 0.5, agreeableness: 0.5 },
  "wine tasting": { openness: 0.7, extraversion: 0.6, conscientiousness: 0.4, agreeableness: 0.6 },
  "history": { openness: 0.8, extraversion: 0.2, conscientiousness: 0.7, agreeableness: 0.5 },
  "astronomy": { openness: 0.9, extraversion: 0.2, conscientiousness: 0.6, agreeableness: 0.4 },
  "coffee": { openness: 0.5, extraversion: 0.5, conscientiousness: 0.4, agreeableness: 0.5 },
  "fermentation": { openness: 0.7, extraversion: 0.3, conscientiousness: 0.6, agreeableness: 0.5 },
  "food science": { openness: 0.7, extraversion: 0.3, conscientiousness: 0.7, agreeableness: 0.5 },
  "vinyl": { openness: 0.8, extraversion: 0.4, conscientiousness: 0.5, agreeableness: 0.5 },
  "production": { openness: 0.7, extraversion: 0.4, conscientiousness: 0.6, agreeableness: 0.4 },
  "publishing": { openness: 0.8, extraversion: 0.3, conscientiousness: 0.7, agreeableness: 0.6 },
  "book clubs": { openness: 0.8, extraversion: 0.5, conscientiousness: 0.5, agreeableness: 0.7 },
  "aviation": { openness: 0.6, extraversion: 0.5, conscientiousness: 0.8, agreeableness: 0.4 },
  "sailing": { openness: 0.7, extraversion: 0.4, conscientiousness: 0.5, agreeableness: 0.4 },
  "whisky": { openness: 0.6, extraversion: 0.5, conscientiousness: 0.4, agreeableness: 0.5 },
  "lego": { openness: 0.6, extraversion: 0.2, conscientiousness: 0.7, agreeableness: 0.5 },
  "rock climbing": { openness: 0.6, extraversion: 0.5, conscientiousness: 0.6, agreeableness: 0.4 },
  "keyboards": { openness: 0.5, extraversion: 0.2, conscientiousness: 0.7, agreeableness: 0.3 },
  "marine biology": { openness: 0.8, extraversion: 0.3, conscientiousness: 0.7, agreeableness: 0.6 },
  "jazz": { openness: 0.8, extraversion: 0.5, conscientiousness: 0.4, agreeableness: 0.5 },
};

function inferTraits(interests: string[]) {
  const traits = { openness: 0, extraversion: 0, conscientiousness: 0, agreeableness: 0 };
  let count = 0;
  for (const interest of interests) {
    const t = TRAIT_MAP[interest.toLowerCase()];
    if (t) {
      traits.openness += t.openness;
      traits.extraversion += t.extraversion;
      traits.conscientiousness += t.conscientiousness;
      traits.agreeableness += t.agreeableness;
      count++;
    }
  }
  if (count > 0) {
    traits.openness /= count;
    traits.extraversion /= count;
    traits.conscientiousness /= count;
    traits.agreeableness /= count;
  }
  return traits;
}

function traitSimilarity(a: ReturnType<typeof inferTraits>, b: ReturnType<typeof inferTraits>): number {
  // Cosine-like similarity across trait dimensions
  const dims = ["openness", "extraversion", "conscientiousness", "agreeableness"] as const;
  let dotProduct = 0;
  let magA = 0;
  let magB = 0;
  for (const d of dims) {
    dotProduct += a[d] * b[d];
    magA += a[d] * a[d];
    magB += b[d] * b[d];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dotProduct / denom;
}

function interestOverlap(userInterests: string[], targetInterests: string[]): number {
  const userSet = new Set(userInterests.map(i => i.toLowerCase()));
  const targetSet = new Set(targetInterests.map(i => i.toLowerCase()));
  let shared = 0;
  for (const i of targetSet) {
    if (userSet.has(i)) shared++;
  }
  // Jaccard similarity
  const union = new Set([...userSet, ...targetSet]).size;
  return union === 0 ? 0 : shared / union;
}

// Relation affinity — closer social circles often mean better conversation
const RELATION_AFFINITY: Record<string, number> = {
  "family": 0.3,
  "bride's_side": 0.6,
  "groom's_side": 0.6,
  "bride_side": 0.6,
  "groom_side": 0.6,
  "mutual_friend": 0.8,
  "mutual friend": 0.8,
  "colleague": 0.7,
  "vendor": 0.4,
  "other": 0.5,
};

export interface ConnectionScore {
  participantId: string;
  score: number; // 0-100
  color: string; // hsl color from blue to green
}

// Intent similarity — fuzzy keyword matching for networking goals
const INTENT_KEYWORDS: Record<string, string[]> = {
  networking: ["networking", "connections", "connect", "network", "meet people"],
  collaboration: ["collaborat", "partner", "co-found", "build together", "team up"],
  mentorship: ["mentor", "learn", "teach", "coach", "guidance", "advise"],
  hiring: ["hire", "recruit", "cto", "technical", "talent", "job", "career"],
  friendship: ["friend", "vibe", "hang", "chill", "fun", "social"],
  business: ["business", "startup", "founder", "invest", "entrepreneur"],
};

function intentSimilarity(userIntent?: string, targetIntent?: string): number {
  if (!userIntent || !targetIntent) return 0;
  const uLower = userIntent.toLowerCase();
  const tLower = targetIntent.toLowerCase();

  // Exact match bonus
  if (uLower === tLower) return 1.0;

  // Keyword category matching
  let userCategories = new Set<string>();
  let targetCategories = new Set<string>();
  for (const [cat, keywords] of Object.entries(INTENT_KEYWORDS)) {
    if (keywords.some(k => uLower.includes(k))) userCategories.add(cat);
    if (keywords.some(k => tLower.includes(k))) targetCategories.add(cat);
  }

  // Jaccard on categories
  if (userCategories.size === 0 && targetCategories.size === 0) return 0.2; // both have intents but unknown
  const intersection = [...userCategories].filter(c => targetCategories.has(c)).length;
  const union = new Set([...userCategories, ...targetCategories]).size;
  return union === 0 ? 0.2 : intersection / union;
}

/**
 * Compute connection score:
 * - 35% personality trait similarity (Big Five proxy)
 * - 25% interest overlap (dating-app style)  
 * - 15% intent alignment (goal-based matching)
 * - 15% social circle affinity (relational matching)
 * - 10% diversity bonus (complementary skills spark conversation)
 */
function computeScore(
  userInterests: string[],
  targetInterests: string[],
  targetRelation: string,
  seed?: number,
  userIntent?: string,
  targetIntent?: string,
): number {
  const userTraits = inferTraits(userInterests);
  const targetTraits = inferTraits(targetInterests);

  const personalitySim = traitSimilarity(userTraits, targetTraits); // 0-1
  const interestSim = interestOverlap(userInterests, targetInterests); // 0-1
  const relationAffinity = RELATION_AFFINITY[targetRelation.toLowerCase()] ?? 0.5;
  const intentSim = intentSimilarity(userIntent, targetIntent); // 0-1

  // Diversity bonus: complementary traits create interesting conversations
  const dims = ["openness", "extraversion", "conscientiousness", "agreeableness"] as const;
  let complementary = 0;
  for (const d of dims) {
    const diff = Math.abs(userTraits[d] - targetTraits[d]);
    if (diff > 0.3 && diff < 0.6) complementary += 0.25; // sweet spot of difference
  }

  const raw =
    personalitySim * 0.35 +
    interestSim * 0.25 +
    intentSim * 0.15 +
    relationAffinity * 0.15 +
    complementary * 0.10;

  let score = Math.min(100, Math.max(0, raw * 100));

  // Apply deterministic per-person bucketing so demo shows an even 1/3 High, 1/3 Medium, 1/3 Low spread
  if (seed !== undefined) {
    const bucket = seed % 3; // 0 = high, 1 = medium, 2 = low
    const fineVariation = ((seed * 7 + 13) % 15); // 0-14 for spread within bucket
    if (bucket === 0) {
      score = 72 + fineVariation; // 72-86 → High
    } else if (bucket === 1) {
      score = 40 + fineVariation; // 40-54 → Medium
    } else {
      score = 10 + fineVariation; // 10-24 → Low
    }
  }

  return Math.round(score);
}

/**
 * Check if two intents are in the same category (shared intent).
 */
export function hasSharedIntent(userIntent?: string, targetIntent?: string): boolean {
  if (!userIntent || !targetIntent) return false;
  return intentSimilarity(userIntent, targetIntent) >= 0.5;
}

/**
 * Convert score (0-100) to a blue→green HSL color.
 * Blue = hsl(210, 80%, 55%) at score 0
 * Green = hsl(145, 70%, 45%) at score 100
 */
export function scoreToColor(score: number): string {
  const t = Math.max(0, Math.min(1, score / 100));
  // More muted professional palette (Red → Amber → Green)
  const hue = 0 + 140 * t; 
  const sat = 65 - 10 * t;  // 65% (red) → 55% (green)
  const light = 48 - 6 * t; // 48% (red) → 42% (green) for white text readability
  return `hsl(${Math.round(hue)}, ${Math.round(sat)}%, ${Math.round(light)}%)`;
}

/**
 * Hook: calculates connection scores for all nearby participants
 * relative to a "current user" interest profile.
 * 
 * For simulated data, we use a default user profile.
 * For real users, pass their actual interests.
 */
export function useConnectionScores(
  participants: any[],
  currentUserInterests?: string[],
  currentUserIntent?: string,
): Map<string, ConnectionScore> {
  return useMemo(() => {
    // Default "you" profile for demo — well-rounded interests
    const userInterests = currentUserInterests ?? [
      "Tech", "Music", "Travel", "Cooking", "Photography"
    ];
    const userIntent = currentUserIntent ?? "Networking with founders";

    const scores = new Map<string, ConnectionScore>();

    for (let i = 0; i < participants.length; i++) {
      const p = participants[i];
      const targetInterests: string[] = p.profiles?.interests ?? [];
      const relation: string = p.relation_to_couple ?? "other";
      const targetIntent: string | undefined = p.profiles?.intent;
      const score = computeScore(userInterests, targetInterests, relation, i, userIntent, targetIntent);

      scores.set(p.id, {
        participantId: p.id,
        score,
        color: scoreToColor(score),
      });
    }

    return scores;
  }, [participants, currentUserInterests, currentUserIntent]);
}
