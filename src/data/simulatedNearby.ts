import { RadarBlip, BlipStatus } from "@/components/terminal/RadarVisualization";

// 20 simulated nearby users for testing the WED026 event
export const SIMULATED_NEARBY_USERS: RadarBlip[] = [
  { id: "user-1", name: "Sarah Chen", initials: "SC", angle: 45, distance: 0.4, status: "normal", timeRemaining: 98 },
  { id: "user-2", name: "Marcus Johnson", initials: "MJ", angle: 120, distance: 0.7, status: "normal", timeRemaining: 115 },
  { id: "user-3", name: "Emily Rodriguez", initials: "ER", angle: 200, distance: 0.3, status: "warning", timeRemaining: 45 },
  { id: "user-4", name: "David Kim", initials: "DK", angle: 280, distance: 0.6, status: "normal", timeRemaining: 102 },
  { id: "user-5", name: "Priya Patel", initials: "PP", angle: 330, distance: 0.5, status: "critical", timeRemaining: 15 },
  { id: "user-6", name: "James Wilson", initials: "JW", angle: 90, distance: 0.85, status: "normal", timeRemaining: 88 },
  { id: "user-7", name: "Aisha Mohammed", initials: "AM", angle: 160, distance: 0.25, status: "normal", timeRemaining: 120 },
  { id: "user-8", name: "Michael Torres", initials: "MT", angle: 15, distance: 0.55, status: "normal", timeRemaining: 95 },
  { id: "user-9", name: "Jessica Liu", initials: "JL", angle: 75, distance: 0.35, status: "warning", timeRemaining: 52 },
  { id: "user-10", name: "Robert Anderson", initials: "RA", angle: 135, distance: 0.8, status: "normal", timeRemaining: 110 },
  { id: "user-11", name: "Sofia Martinez", initials: "SM", angle: 225, distance: 0.45, status: "normal", timeRemaining: 78 },
  { id: "user-12", name: "William Brown", initials: "WB", angle: 270, distance: 0.65, status: "warning", timeRemaining: 38 },
  { id: "user-13", name: "Olivia Taylor", initials: "OT", angle: 310, distance: 0.5, status: "normal", timeRemaining: 105 },
  { id: "user-14", name: "Daniel Lee", initials: "DL", angle: 350, distance: 0.3, status: "normal", timeRemaining: 112 },
  { id: "user-15", name: "Emma White", initials: "EW", angle: 60, distance: 0.75, status: "critical", timeRemaining: 22 },
  { id: "user-16", name: "Christopher Davis", initials: "CD", angle: 180, distance: 0.4, status: "normal", timeRemaining: 90 },
  { id: "user-17", name: "Ava Thompson", initials: "AT", angle: 240, distance: 0.55, status: "normal", timeRemaining: 85 },
  { id: "user-18", name: "Benjamin Garcia", initials: "BG", angle: 300, distance: 0.7, status: "warning", timeRemaining: 55 },
  { id: "user-19", name: "Mia Jackson", initials: "MJ", angle: 30, distance: 0.2, status: "normal", timeRemaining: 118 },
  { id: "user-20", name: "Alexander Wright", initials: "AW", angle: 150, distance: 0.9, status: "normal", timeRemaining: 72 },
];

// Extended profile data for the radar detail view - 20 profiles
export const SIMULATED_PROFILES: Record<string, {
  displayName: string;
  phoneticName?: string;
  shortBio: string;
  interests: string[];
  relation: string;
  tableNumber?: string;
  socialLinks?: { platform: "linkedin" | "instagram"; url: string }[];
}> = {
  "user-1": {
    displayName: "Sarah Chen",
    phoneticName: "SAH-rah CHEN",
    shortBio: "Wedding planner & travel enthusiast. Love finding hidden gems!",
    interests: ["Travel", "Photography", "Cooking"],
    relation: "Bride's Side",
    tableNumber: "3",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/sarahchen" },
      { platform: "instagram", url: "https://instagram.com/sarahchen" },
    ],
  },
  "user-2": {
    displayName: "Marcus Johnson",
    shortBio: "Tech entrepreneur, jazz lover, amateur chef",
    interests: ["Tech", "Music", "Cooking"],
    relation: "Groom's Side",
    tableNumber: "5",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/marcusjohnson" },
    ],
  },
  "user-3": {
    displayName: "Emily Rodriguez",
    phoneticName: "EM-uh-lee",
    shortBio: "Interior designer with a passion for sustainable living",
    interests: ["Art", "Nature", "Reading"],
    relation: "Mutual Friend",
    tableNumber: "3",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/emilydesigns" },
    ],
  },
  "user-4": {
    displayName: "David Kim",
    shortBio: "Software engineer by day, rock climber by weekend",
    interests: ["Tech", "Fitness", "Gaming"],
    relation: "Colleague",
    tableNumber: "7",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/davidkim" },
      { platform: "instagram", url: "https://instagram.com/davidclimbs" },
    ],
  },
  "user-5": {
    displayName: "Priya Patel",
    phoneticName: "PREE-yah puh-TEL",
    shortBio: "Medical resident, yoga instructor, bookworm",
    interests: ["Reading", "Fitness", "Travel"],
    relation: "Bride's Side",
    tableNumber: "2",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/priyapatel" },
    ],
  },
  "user-6": {
    displayName: "James Wilson",
    shortBio: "Financial analyst with a secret love for karaoke",
    interests: ["Music", "Sports", "Movies"],
    relation: "Groom's Side",
    tableNumber: "6",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/jameswilson" },
    ],
  },
  "user-7": {
    displayName: "Aisha Mohammed",
    phoneticName: "eye-EE-sha",
    shortBio: "Documentary filmmaker exploring human connections",
    interests: ["Movies", "Photography", "Art"],
    relation: "Mutual Friend",
    tableNumber: "4",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/aishamohammed" },
      { platform: "instagram", url: "https://instagram.com/aishafilms" },
    ],
  },
  "user-8": {
    displayName: "Michael Torres",
    shortBio: "Chef and food blogger, always hunting for the best tacos",
    interests: ["Cooking", "Travel", "Photography"],
    relation: "Groom's Side",
    tableNumber: "8",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/cheftorres" },
    ],
  },
  "user-9": {
    displayName: "Jessica Liu",
    shortBio: "Architect who loves building LEGO in spare time",
    interests: ["Art", "Gaming", "Nature"],
    relation: "Bride's Side",
    tableNumber: "3",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/jessicaliu" },
      { platform: "instagram", url: "https://instagram.com/jessbuilds" },
    ],
  },
  "user-10": {
    displayName: "Robert Anderson",
    phoneticName: "ROB-ert",
    shortBio: "Retired teacher, now full-time gardener and grandpa",
    interests: ["Nature", "Reading", "Cooking"],
    relation: "Family",
    tableNumber: "1",
    // No social links - part of the 20% without
  },
  "user-11": {
    displayName: "Sofia Martinez",
    phoneticName: "so-FEE-ah",
    shortBio: "Dance instructor and event coordinator extraordinaire",
    interests: ["Music", "Fitness", "Art"],
    relation: "Vendor",
    tableNumber: "10",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/sofiadances" },
    ],
  },
  "user-12": {
    displayName: "William Brown",
    shortBio: "Marketing exec who dreams of sailing around the world",
    interests: ["Travel", "Sports", "Movies"],
    relation: "Colleague",
    tableNumber: "7",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/williambrown" },
    ],
  },
  "user-13": {
    displayName: "Olivia Taylor",
    shortBio: "Pediatric nurse with an infectious smile",
    interests: ["Reading", "Cooking", "Nature"],
    relation: "Bride's Side",
    tableNumber: "2",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/oliviataylor" },
    ],
  },
  "user-14": {
    displayName: "Daniel Lee",
    shortBio: "Startup founder, coffee addict, amateur astronomer",
    interests: ["Tech", "Photography", "Travel"],
    relation: "Groom's Side",
    tableNumber: "5",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/daniellee" },
      { platform: "instagram", url: "https://instagram.com/danielstars" },
    ],
  },
  "user-15": {
    displayName: "Emma White",
    shortBio: "Fashion designer turning vintage into modern art",
    interests: ["Art", "Music", "Movies"],
    relation: "Mutual Friend",
    tableNumber: "4",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/emmawhite" },
    ],
  },
  "user-16": {
    displayName: "Christopher Davis",
    shortBio: "Former athlete now coaching youth basketball",
    interests: ["Sports", "Fitness", "Gaming"],
    relation: "Groom's Side",
    tableNumber: "6",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/christopherdavis" },
    ],
  },
  "user-17": {
    displayName: "Ava Thompson",
    phoneticName: "AY-vah",
    shortBio: "Environmental scientist saving one reef at a time",
    interests: ["Nature", "Travel", "Photography"],
    relation: "Bride's Side",
    tableNumber: "2",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/avathompson" },
      { platform: "instagram", url: "https://instagram.com/avareefs" },
    ],
  },
  "user-18": {
    displayName: "Benjamin Garcia",
    shortBio: "Music producer and vinyl collector since age 12",
    interests: ["Music", "Tech", "Art"],
    relation: "Mutual Friend",
    tableNumber: "9",
    // No social links - part of the 20% without
  },
  "user-19": {
    displayName: "Mia Jackson",
    shortBio: "Book editor who finished 100 novels last year",
    interests: ["Reading", "Movies", "Cooking"],
    relation: "Bride's Side",
    tableNumber: "3",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/miareads" },
    ],
  },
  "user-20": {
    displayName: "Alexander Wright",
    shortBio: "Pilot who has visited 47 countries and counting",
    interests: ["Travel", "Photography", "Sports"],
    relation: "Family",
    tableNumber: "1",
    // No social links - part of the 20% without
  },
};

// Event data for WED026
export const TEST_EVENT = {
  id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  code: "WED026",
  name: "Sarah & Michael's Wedding",
  date: "2026-06-15T16:00:00Z",
  venue: "Rosewood Gardens",
  isActive: true,
};

// Calculate time-based status for profiles
export function getBlipStatus(timeRemaining: number): BlipStatus {
  if (timeRemaining <= 30) return "critical";
  if (timeRemaining <= 60) return "warning";
  return "normal";
}

// Format time remaining
export function formatTimeRemaining(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// Convert simulated data to the format expected by Nearby.tsx
export function getSimulatedNearbyParticipants() {
  return SIMULATED_NEARBY_USERS.map((user) => {
    const profile = SIMULATED_PROFILES[user.id];
    const now = new Date();
    // Set last_proximity_at based on timeRemaining (simulating 2-minute window)
    const lastProximityAt = new Date(now.getTime() - (120 - (user.timeRemaining || 60)) * 1000);
    
    return {
      id: user.id,
      event_id: TEST_EVENT.id,
      user_id: user.id,
      relation_to_couple: profile?.relation?.toLowerCase().replace(/['\s]/g, "_") || "other",
      table_number: profile?.tableNumber || null,
      checked_in_at: new Date().toISOString(),
      last_proximity_at: lastProximityAt.toISOString(),
      profiles: {
        display_name: profile?.displayName || user.name,
        phonetic_name: profile?.phoneticName || null,
        short_bio: profile?.shortBio || null,
        interests: profile?.interests || [],
        photo_url: null,
        social_links: profile?.socialLinks || null,
      },
      visibility_settings: [{
        show_full_name: true,
        show_photo: true,
        show_bio: true,
        show_interests: true,
        show_table: true,
        show_relation: true,
        ghost_mode: false,
      }],
    };
  });
}
