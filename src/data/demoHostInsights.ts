// Demo data for "Sarah & Michael's Wedding" host insights

const weddingStart = new Date("2025-06-14T16:00:00Z");

function hourBucket(offset: number): string {
  const d = new Date(weddingStart);
  d.setHours(d.getHours() + offset);
  return d.toISOString();
}

export const demoVelocity = {
  median_seconds: 342,
  avg_seconds: 487,
  total_connections: 67,
  connections_per_hour: [
    { hour: hourBucket(0), count: 3 },
    { hour: hourBucket(1), count: 8 },
    { hour: hourBucket(2), count: 14 },
    { hour: hourBucket(3), count: 19 },
    { hour: hourBucket(4), count: 12 },
    { hour: hourBucket(5), count: 7 },
    { hour: hourBucket(6), count: 4 },
  ],
  event_start: weddingStart.toISOString(),
  event_end: new Date(weddingStart.getTime() + 7 * 3600_000).toISOString(),
};

export const demoDensity = [
  {
    zone_id: "z1",
    zone_name: "cocktail_lounge",
    zone_label: "Cocktail Lounge",
    zone_color: "#f59e0b",
    total_encounters: 142,
    total_duration_seconds: 28400,
    time_series: [
      { bucket: hourBucket(0), encounter_count: 12, duration_seconds: 2400 },
      { bucket: hourBucket(1), encounter_count: 38, duration_seconds: 7200 },
      { bucket: hourBucket(2), encounter_count: 42, duration_seconds: 8400 },
      { bucket: hourBucket(3), encounter_count: 30, duration_seconds: 6000 },
      { bucket: hourBucket(4), encounter_count: 14, duration_seconds: 2800 },
      { bucket: hourBucket(5), encounter_count: 6, duration_seconds: 1600 },
    ],
  },
  {
    zone_id: "z2",
    zone_name: "dance_floor",
    zone_label: "Dance Floor",
    zone_color: "#ec4899",
    total_encounters: 198,
    total_duration_seconds: 36700,
    time_series: [
      { bucket: hourBucket(0), encounter_count: 4, duration_seconds: 800 },
      { bucket: hourBucket(1), encounter_count: 10, duration_seconds: 2000 },
      { bucket: hourBucket(2), encounter_count: 28, duration_seconds: 5200 },
      { bucket: hourBucket(3), encounter_count: 52, duration_seconds: 10400 },
      { bucket: hourBucket(4), encounter_count: 60, duration_seconds: 11000 },
      { bucket: hourBucket(5), encounter_count: 44, duration_seconds: 7300 },
    ],
  },
  {
    zone_id: "z3",
    zone_name: "garden_terrace",
    zone_label: "Garden Terrace",
    zone_color: "#22c55e",
    total_encounters: 87,
    total_duration_seconds: 19200,
    time_series: [
      { bucket: hourBucket(0), encounter_count: 20, duration_seconds: 4000 },
      { bucket: hourBucket(1), encounter_count: 24, duration_seconds: 5200 },
      { bucket: hourBucket(2), encounter_count: 18, duration_seconds: 3600 },
      { bucket: hourBucket(3), encounter_count: 12, duration_seconds: 3200 },
      { bucket: hourBucket(4), encounter_count: 8, duration_seconds: 1800 },
      { bucket: hourBucket(5), encounter_count: 5, duration_seconds: 1400 },
    ],
  },
  {
    zone_id: "z4",
    zone_name: "main_hall",
    zone_label: "Main Hall",
    zone_color: "#3b82f6",
    total_encounters: 163,
    total_duration_seconds: 31500,
    time_series: [
      { bucket: hourBucket(0), encounter_count: 30, duration_seconds: 6000 },
      { bucket: hourBucket(1), encounter_count: 36, duration_seconds: 7200 },
      { bucket: hourBucket(2), encounter_count: 34, duration_seconds: 6400 },
      { bucket: hourBucket(3), encounter_count: 28, duration_seconds: 5200 },
      { bucket: hourBucket(4), encounter_count: 20, duration_seconds: 3800 },
      { bucket: hourBucket(5), encounter_count: 15, duration_seconds: 2900 },
    ],
  },
  {
    zone_id: "z5",
    zone_name: "photo_booth",
    zone_label: "Photo Booth",
    zone_color: "#a855f7",
    total_encounters: 54,
    total_duration_seconds: 9700,
    time_series: [
      { bucket: hourBucket(1), encounter_count: 8, duration_seconds: 1600 },
      { bucket: hourBucket(2), encounter_count: 14, duration_seconds: 2800 },
      { bucket: hourBucket(3), encounter_count: 16, duration_seconds: 2600 },
      { bucket: hourBucket(4), encounter_count: 10, duration_seconds: 1800 },
      { bucket: hourBucket(5), encounter_count: 6, duration_seconds: 900 },
    ],
  },
];

export const demoSparkConversion = {
  total_high_score_recommendations: 84,
  converted_connections: 38,
  conversion_rate: 45.2,
  score_distribution: [
    { score_bucket: 80, total: 32, converted: 10, rate: 31.3 },
    { score_bucket: 90, total: 52, converted: 28, rate: 53.8 },
  ],
  avg_spark_score_connected: 91,
  avg_spark_score_all: 86,
};

// Additional rich data for new visualizations

export const demoEngagementRadar = [
  { metric: "Conversations", value: 78 },
  { metric: "Connections", value: 67 },
  { metric: "Verifications", value: 82 },
  { metric: "Cross-Group", value: 54 },
  { metric: "Repeat Encounters", value: 45 },
  { metric: "Photo Booth", value: 61 },
];

export const demoConnectionFlow = [
  { source: "Bride's Side", target: "Groom's Side", value: 24 },
  { source: "Bride's Side", target: "Couple Friends", value: 12 },
  { source: "Bride's Side", target: "Family", value: 8 },
  { source: "Groom's Side", target: "Couple Friends", value: 15 },
  { source: "Groom's Side", target: "Family", value: 10 },
  { source: "Couple Friends", target: "Family", value: 6 },
  { source: "Colleagues", target: "Bride's Side", value: 5 },
  { source: "Colleagues", target: "Groom's Side", value: 7 },
];

export const demoRetentionTimeline = [
  { minute: 0, activeUsers: 12, connections: 0 },
  { minute: 15, activeUsers: 34, connections: 2 },
  { minute: 30, activeUsers: 58, connections: 8 },
  { minute: 45, activeUsers: 72, connections: 14 },
  { minute: 60, activeUsers: 85, connections: 22 },
  { minute: 75, activeUsers: 91, connections: 31 },
  { minute: 90, activeUsers: 88, connections: 42 },
  { minute: 105, activeUsers: 84, connections: 51 },
  { minute: 120, activeUsers: 79, connections: 56 },
  { minute: 135, activeUsers: 74, connections: 61 },
  { minute: 150, activeUsers: 68, connections: 64 },
  { minute: 165, activeUsers: 62, connections: 66 },
  { minute: 180, activeUsers: 55, connections: 67 },
];

export const demoTopConnectors = [
  { name: "Priya K.", connections: 9, group: "Couple Friends" },
  { name: "Marcus J.", connections: 7, group: "Groom's Side" },
  { name: "Emily W.", connections: 6, group: "Bride's Side" },
  { name: "DJ Raj", connections: 6, group: "Vendor" },
  { name: "Sophia L.", connections: 5, group: "Family" },
];

// ─── Key Event Stats (registration, attendance, capacity) ───

export const demoEventStats = {
  eventName: "Sarah & Michael's Wedding",
  eventDate: "2025-06-14",
  venue: "The Grand Terrace",
  venueCapacity: 200,

  // Registration funnel
  invitationsSent: 185,
  invitationsOpened: 168,
  rsvpYes: 142,
  rsvpNo: 18,
  rsvpMaybe: 12,
  rsvpPending: 13,

  // Attendance
  totalRegistered: 142,
  actualAttendees: 118,
  noShows: 24,

  // Derived
  get attendanceRate() { return Math.round((this.actualAttendees / this.totalRegistered) * 100); },
  get capacityUtilization() { return Math.round((this.actualAttendees / this.venueCapacity) * 100); },
  get cancellationRate() { return Math.round(((this.rsvpYes - this.actualAttendees + this.noShows) / this.rsvpYes) * 100); },
  get openRate() { return Math.round((this.invitationsOpened / this.invitationsSent) * 100); },

  // Check-in timeline (cumulative arrivals over event hours)
  checkInTimeline: [
    { time: "3:00 PM", label: "Doors Open", arrivals: 8, cumulative: 8 },
    { time: "3:30 PM", label: "", arrivals: 22, cumulative: 30 },
    { time: "4:00 PM", label: "Ceremony", arrivals: 38, cumulative: 68 },
    { time: "4:30 PM", label: "", arrivals: 18, cumulative: 86 },
    { time: "5:00 PM", label: "Cocktails", arrivals: 14, cumulative: 100 },
    { time: "5:30 PM", label: "", arrivals: 8, cumulative: 108 },
    { time: "6:00 PM", label: "Dinner", arrivals: 6, cumulative: 114 },
    { time: "6:30 PM", label: "", arrivals: 3, cumulative: 117 },
    { time: "7:00 PM", label: "Party", arrivals: 1, cumulative: 118 },
  ],

  // RSVP response timeline (cumulative over days before event)
  rsvpTimeline: [
    { daysOut: 60, responses: 12 },
    { daysOut: 45, responses: 38 },
    { daysOut: 30, responses: 78 },
    { daysOut: 21, responses: 105 },
    { daysOut: 14, responses: 128 },
    { daysOut: 7,  responses: 148 },
    { daysOut: 3,  responses: 160 },
    { daysOut: 1,  responses: 168 },
    { daysOut: 0,  responses: 172 },
  ],

  // Guest source breakdown
  guestSources: [
    { source: "Manual", count: 62 },
    { source: "CSV Import", count: 78 },
    { source: "Link Invite", count: 30 },
    { source: "LinkedIn", count: 15 },
  ],

  // Relation group breakdown (for attendees)
  relationBreakdown: [
    { group: "Bride's Side", invited: 52, attended: 44 },
    { group: "Groom's Side", invited: 48, attended: 38 },
    { group: "Couple Friends", invited: 22, attended: 20 },
    { group: "Family", invited: 30, attended: 28 },
    { group: "Colleagues", invited: 18, attended: 12 },
    { group: "Vendors", invited: 12, attended: 10 },
  ],

  // Invite channel performance
  inviteChannels: [
    { channel: "Email", sent: 120, opened: 112, rsvpd: 98 },
    { channel: "SMS", sent: 40, opened: 38, rsvpd: 32 },
    { channel: "In-App", sent: 15, opened: 14, rsvpd: 10 },
    { channel: "Link", sent: 10, opened: 4, rsvpd: 2 },
  ],
};
