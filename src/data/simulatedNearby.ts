import { RadarBlip, BlipStatus } from "@/components/terminal/RadarVisualization";

// Simulated nearby users for the WED026 test event
export const SIMULATED_NEARBY_USERS: RadarBlip[] = [
  {
    id: "user-1",
    name: "Sarah Chen",
    initials: "SC",
    angle: 45,
    distance: 0.4,
    status: "normal",
    timeRemaining: 98,
  },
  {
    id: "user-2", 
    name: "Marcus Johnson",
    initials: "MJ",
    angle: 120,
    distance: 0.7,
    status: "normal",
    timeRemaining: 115,
  },
  {
    id: "user-3",
    name: "Emily Rodriguez",
    initials: "ER",
    angle: 200,
    distance: 0.3,
    status: "warning",
    timeRemaining: 45,
  },
  {
    id: "user-4",
    name: "David Kim",
    initials: "DK", 
    angle: 280,
    distance: 0.6,
    status: "normal",
    timeRemaining: 102,
  },
  {
    id: "user-5",
    name: "Priya Patel",
    initials: "PP",
    angle: 330,
    distance: 0.5,
    status: "critical",
    timeRemaining: 15,
  },
  {
    id: "user-6",
    name: "James Wilson",
    initials: "JW",
    angle: 90,
    distance: 0.85,
    status: "normal",
    timeRemaining: 88,
  },
  {
    id: "user-7",
    name: "Aisha Mohammed",
    initials: "AM",
    angle: 160,
    distance: 0.25,
    status: "normal",
    timeRemaining: 120,
  },
];

// Extended profile data for the radar detail view
export const SIMULATED_PROFILES: Record<string, {
  displayName: string;
  phoneticName?: string;
  shortBio: string;
  interests: string[];
  relation: string;
  tableNumber?: string;
}> = {
  "user-1": {
    displayName: "Sarah Chen",
    phoneticName: "SAH-rah CHEN",
    shortBio: "Wedding planner & travel enthusiast. Love finding hidden gems!",
    interests: ["Travel", "Photography", "Cooking"],
    relation: "Bride's Side",
    tableNumber: "3",
  },
  "user-2": {
    displayName: "Marcus Johnson",
    shortBio: "Tech entrepreneur, jazz lover, amateur chef",
    interests: ["Tech", "Music", "Cooking"],
    relation: "Groom's Side",
    tableNumber: "5",
  },
  "user-3": {
    displayName: "Emily Rodriguez",
    phoneticName: "EM-uh-lee",
    shortBio: "Interior designer with a passion for sustainable living",
    interests: ["Art", "Nature", "Reading"],
    relation: "Mutual Friend",
    tableNumber: "3",
  },
  "user-4": {
    displayName: "David Kim",
    shortBio: "Software engineer by day, rock climber by weekend",
    interests: ["Tech", "Fitness", "Gaming"],
    relation: "Colleague",
    tableNumber: "7",
  },
  "user-5": {
    displayName: "Priya Patel",
    phoneticName: "PREE-yah puh-TEL",
    shortBio: "Medical resident, yoga instructor, bookworm",
    interests: ["Reading", "Fitness", "Travel"],
    relation: "Bride's Side",
    tableNumber: "2",
  },
  "user-6": {
    displayName: "James Wilson",
    shortBio: "Financial analyst with a secret love for karaoke",
    interests: ["Music", "Sports", "Movies"],
    relation: "Groom's Side",
    tableNumber: "6",
  },
  "user-7": {
    displayName: "Aisha Mohammed",
    shortBio: "Documentary filmmaker exploring human connections",
    interests: ["Movies", "Photography", "Art"],
    relation: "Mutual Friend",
    tableNumber: "4",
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
