import { RadarBlip, BlipStatus } from "@/components/terminal/RadarVisualization";

// Structured bio section type
export interface ProfileSection {
  label: string;
  value: string;
  icon?: "briefcase" | "link" | "star" | "message" | "zap";
}

// UUID mapping for simulated users
const USER_IDS = {
  1: "00000000-0000-4000-a000-000000000001",
  2: "00000000-0000-4000-a000-000000000002",
  3: "00000000-0000-4000-a000-000000000003",
  4: "00000000-0000-4000-a000-000000000004",
  5: "00000000-0000-4000-a000-000000000005",
  6: "00000000-0000-4000-a000-000000000006",
  7: "00000000-0000-4000-a000-000000000007",
  8: "00000000-0000-4000-a000-000000000008",
  9: "00000000-0000-4000-a000-000000000009",
  10: "00000000-0000-4000-a000-000000000010",
  11: "00000000-0000-4000-a000-000000000011",
  12: "00000000-0000-4000-a000-000000000012",
  13: "00000000-0000-4000-a000-000000000013",
  14: "00000000-0000-4000-a000-000000000014",
  15: "00000000-0000-4000-a000-000000000015",
  16: "00000000-0000-4000-a000-000000000016",
  17: "00000000-0000-4000-a000-000000000017",
  18: "00000000-0000-4000-a000-000000000018",
  19: "00000000-0000-4000-a000-000000000019",
  20: "00000000-0000-4000-a000-000000000020",
} as const;

// 20 simulated nearby users for testing the WED026 event
export const SIMULATED_NEARBY_USERS: RadarBlip[] = [
  { id: USER_IDS[1], name: "Sarah Chen", initials: "SC", angle: 45, distance: 0.4, status: "normal", timeRemaining: 98 },
  { id: USER_IDS[2], name: "Marcus Johnson", initials: "MJ", angle: 120, distance: 0.7, status: "normal", timeRemaining: 115 },
  { id: USER_IDS[3], name: "Emily Rodriguez", initials: "ER", angle: 200, distance: 0.3, status: "warning", timeRemaining: 45 },
  { id: USER_IDS[4], name: "David Kim", initials: "DK", angle: 280, distance: 0.6, status: "normal", timeRemaining: 102 },
  { id: USER_IDS[5], name: "Priya Patel", initials: "PP", angle: 330, distance: 0.5, status: "critical", timeRemaining: 15 },
  { id: USER_IDS[6], name: "James Wilson", initials: "JW", angle: 90, distance: 0.85, status: "normal", timeRemaining: 88 },
  { id: USER_IDS[7], name: "Aisha Mohammed", initials: "AM", angle: 160, distance: 0.25, status: "normal", timeRemaining: 120 },
  { id: USER_IDS[8], name: "Michael Torres", initials: "MT", angle: 15, distance: 0.55, status: "normal", timeRemaining: 95 },
  { id: USER_IDS[9], name: "Jessica Liu", initials: "JL", angle: 75, distance: 0.35, status: "warning", timeRemaining: 52 },
  { id: USER_IDS[10], name: "Robert Anderson", initials: "RA", angle: 135, distance: 0.8, status: "normal", timeRemaining: 110 },
  { id: USER_IDS[11], name: "Sofia Martinez", initials: "SM", angle: 225, distance: 0.45, status: "normal", timeRemaining: 78 },
  { id: USER_IDS[12], name: "William Brown", initials: "WB", angle: 270, distance: 0.65, status: "warning", timeRemaining: 38 },
  { id: USER_IDS[13], name: "Olivia Taylor", initials: "OT", angle: 310, distance: 0.5, status: "normal", timeRemaining: 105 },
  { id: USER_IDS[14], name: "Daniel Lee", initials: "DL", angle: 350, distance: 0.3, status: "normal", timeRemaining: 112 },
  { id: USER_IDS[15], name: "Emma White", initials: "EW", angle: 60, distance: 0.75, status: "critical", timeRemaining: 22 },
  { id: USER_IDS[16], name: "Christopher Davis", initials: "CD", angle: 180, distance: 0.4, status: "normal", timeRemaining: 90 },
  { id: USER_IDS[17], name: "Ava Thompson", initials: "AT", angle: 240, distance: 0.55, status: "normal", timeRemaining: 85 },
  { id: USER_IDS[18], name: "Benjamin Garcia", initials: "BG", angle: 300, distance: 0.7, status: "warning", timeRemaining: 55 },
  { id: USER_IDS[19], name: "Mia Jackson", initials: "MJ", angle: 30, distance: 0.2, status: "normal", timeRemaining: 118 },
  { id: USER_IDS[20], name: "Alexander Wright", initials: "AW", angle: 150, distance: 0.9, status: "normal", timeRemaining: 72 },
];

// Extended profile data for the radar detail view - 20 profiles
export const SIMULATED_PROFILES: Record<string, {
  displayName: string;
  phoneticName?: string;
  shortBio: string;
  expandedBio: string;
  bioSections: ProfileSection[];
  interests: string[];
  relation: string;
  tableNumber?: string;
  intent?: string;
  socialLinks?: { platform: "linkedin" | "instagram"; url: string }[];
  sparkConnection?: string;
}> = {
  [USER_IDS[1]]: {
    displayName: "Sarah Chen",
    phoneticName: "SAH-rah CHEN",
    shortBio: "Wedding planner & travel enthusiast. Love finding hidden gems!",
    expandedBio: "Sarah runs a boutique wedding planning studio in San Francisco, specializing in multicultural ceremonies.",
    bioSections: [
      { label: "What they do", value: "Runs a boutique wedding planning studio in SF — 200+ weddings across 15 countries, specializing in multicultural ceremonies.", icon: "briefcase" },
      { label: "Connection to couple", value: "Met the bride during a destination wedding in Bali. They've been close friends ever since.", icon: "link" },
      { label: "Notable", value: "Maintains a running list of 500+ hidden restaurant gems worldwide. Street food market aficionado across Southeast Asia.", icon: "star" },
      { label: "Good opener", value: "\"What's the best hole-in-the-wall restaurant you've ever found?\"", icon: "message" },
    ],
    interests: ["Travel", "Photography", "Cooking", "Wine Tasting", "Hiking"],
    intent: "Networking",
    relation: "Bride's Side",
    tableNumber: "3",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/sarahchen" },
      { platform: "instagram", url: "https://instagram.com/sarahchen" },
    ],
    sparkConnection: "You both share a deep love for travel photography and discovering hidden culinary gems — Sarah's 500+ restaurant list could complement your travel plans perfectly.",
  },
  [USER_IDS[2]]: {
    displayName: "Marcus Johnson",
    shortBio: "Tech entrepreneur, jazz lover, amateur chef",
    expandedBio: "Marcus co-founded a fintech startup that helps small businesses manage cash flow.",
    bioSections: [
      { label: "What they do", value: "Co-founded a fintech startup for small business cash flow. Also plays tenor sax in a local jazz quartet.", icon: "briefcase" },
      { label: "Connection to couple", value: "College roommate of the groom freshman year — still gets roasted for setting off smoke alarms while cooking.", icon: "link" },
      { label: "Notable", value: "3-year quest to perfect his smoked brisket recipe. Performs jazz at wine bars around the city.", icon: "star" },
      { label: "Good opener", value: "\"What's the secret to great brisket?\" or ask about his favorite Miles Davis record.", icon: "message" },
    ],
    interests: ["Tech", "Music", "Cooking", "Jazz", "Entrepreneurship"],
    intent: "Find a Technical CTO",
    relation: "Groom's Side",
    tableNumber: "5",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/marcusjohnson" },
    ],
    sparkConnection: "Both of you are passionate about entrepreneurship and tech — Marcus is actively seeking a technical co-founder, which aligns with your networking goals.",
  },
  [USER_IDS[3]]: {
    displayName: "Emily Rodriguez",
    phoneticName: "EM-uh-lee",
    shortBio: "Interior designer with a passion for sustainable living",
    expandedBio: "Emily runs a sustainable interior design practice that focuses on reclaimed materials and biophilic design.",
    bioSections: [
      { label: "What they do", value: "Sustainable interior designer. Featured in Dwell & Architectural Digest for converting a 1920s warehouse into artist studios.", icon: "briefcase" },
      { label: "Connection to couple", value: "Knows both through a community garden project they all volunteered at together.", icon: "link" },
      { label: "Notable", value: "Can identify every plant species in a room and tell the history behind any piece of furniture. Mid-century modern expert.", icon: "star" },
      { label: "Good opener", value: "\"I love this venue's design — what stands out to you as a designer?\"", icon: "message" },
    ],
    interests: ["Art", "Nature", "Reading", "Sustainability", "Design"],
    intent: "Looking for Collaborators",
    relation: "Mutual Friend",
    tableNumber: "3",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/emilydesigns" },
    ],
    sparkConnection: "You share a mutual passion for sustainability and design — Emily's expertise in biophilic spaces could spark an exciting creative collaboration.",
  },
  [USER_IDS[4]]: {
    displayName: "David Kim",
    shortBio: "Software engineer by day, rock climber by weekend",
    expandedBio: "David is a senior engineer at a well-known robotics company where he works on computer vision systems.",
    bioSections: [
      { label: "What they do", value: "Senior engineer at a robotics company — computer vision systems. Builds custom mechanical keyboards as a hobby.", icon: "briefcase" },
      { label: "Connection to couple", value: "Weekend bouldering buddy with the groom for five years at the local climbing gym.", icon: "link" },
      { label: "Notable", value: "Has climbed in Yosemite, Joshua Tree, and Fontainebleau. Training for a multi-pitch route in Patagonia next year.", icon: "star" },
      { label: "Good opener", value: "\"What's the most challenging climb you've done?\" or ask about his keyboard builds.", icon: "message" },
    ],
    interests: ["Tech", "Fitness", "Gaming", "Rock Climbing", "Keyboards"],
    intent: "Making Friends",
    relation: "Colleague",
    tableNumber: "7",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/davidkim" },
      { platform: "instagram", url: "https://instagram.com/davidclimbs" },
    ],
    sparkConnection: "You're both in tech and share a love for pushing physical limits — David's computer vision work and outdoor adventures make for fascinating crossover conversations.",
  },
  [USER_IDS[5]]: {
    displayName: "Priya Patel",
    phoneticName: "PREE-yah puh-TEL",
    shortBio: "Medical resident, yoga instructor, bookworm",
    expandedBio: "Priya is in her final year of residency in pediatrics and moonlights as a certified yoga instructor.",
    bioSections: [
      { label: "What they do", value: "Final-year pediatrics resident and certified yoga instructor. Reads ~60 books/year — literary fiction and medical memoirs.", icon: "briefcase" },
      { label: "Connection to couple", value: "College roommate of the bride. They've traveled together to 12 countries.", icon: "link" },
      { label: "Notable", value: "Runs a book club with med school friends. Deeply involved in a nonprofit providing free health screenings.", icon: "star" },
      { label: "Good opener", value: "\"What are you reading right now?\" — she always has a thoughtful recommendation ready.", icon: "message" },
    ],
    interests: ["Reading", "Fitness", "Travel", "Yoga", "Medicine"],
    intent: "Learning & Mentorship",
    relation: "Bride's Side",
    tableNumber: "2",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/priyapatel" },
    ],
    sparkConnection: "You both value personal growth and learning — Priya's mentorship mindset and her 60-books-a-year habit means she's always discovering insights worth sharing.",
  },
  [USER_IDS[6]]: {
    displayName: "James Wilson",
    shortBio: "Financial analyst with a secret love for karaoke",
    expandedBio: "James works in private equity and genuinely enjoys building spreadsheet models on weekends.",
    bioSections: [
      { label: "What they do", value: "Private equity analyst. Competitive amateur karaoke singer — go-to song is 'Don't Stop Believin'.'", icon: "briefcase" },
      { label: "Connection to couple", value: "Friends with the groom since high school. They still run the same fantasy football league from age 16.", icon: "link" },
      { label: "Notable", value: "Has visited 22 MLB stadiums and counting. Devoted sports fan with encyclopedic stats knowledge.", icon: "star" },
      { label: "Good opener", value: "\"Who's your fantasy football pick this year?\" or challenge him to a karaoke duet later.", icon: "message" },
    ],
    interests: ["Music", "Sports", "Movies", "Finance", "Karaoke"],
    intent: "Just vibing ✌️",
    relation: "Groom's Side",
    tableNumber: "6",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/jameswilson" },
    ],
    sparkConnection: "James brings infectious energy to every room — if you're looking for someone to make any gathering more fun, he's your guy for karaoke and sports debates.",
  },
  [USER_IDS[7]]: {
    displayName: "Aisha Mohammed",
    phoneticName: "eye-EE-sha",
    shortBio: "Documentary filmmaker exploring human connections",
    expandedBio: "Aisha is an independent documentary filmmaker whose work focuses on diaspora communities.",
    bioSections: [
      { label: "What they do", value: "Independent documentary filmmaker focused on diaspora stories. Recent short screened at Tribeca and SXSW.", icon: "briefcase" },
      { label: "Connection to couple", value: "Met the couple through a mutual friend at a film screening and became part of their close circle.", icon: "link" },
      { label: "Notable", value: "Talented portrait photographer — she often shoots candid moments at gatherings. Has a gift for asking great questions.", icon: "star" },
      { label: "Good opener", value: "\"What story are you working on right now?\" — she loves sharing what inspires her.", icon: "message" },
    ],
    interests: ["Movies", "Photography", "Art", "Storytelling", "Culture"],
    intent: "Looking for Collaborators",
    relation: "Mutual Friend",
    tableNumber: "4",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/aishamohammed" },
      { platform: "instagram", url: "https://instagram.com/aishafilms" },
    ],
    sparkConnection: "You both thrive on storytelling and creative collaboration — Aisha's documentary work and her gift for asking great questions make her an ideal creative partner.",
  },
  [USER_IDS[8]]: {
    displayName: "Michael Torres",
    shortBio: "Chef and food blogger, always hunting for the best tacos",
    expandedBio: "Michael is a sous chef at a Michelin-starred restaurant and runs a popular food blog.",
    bioSections: [
      { label: "What they do", value: "Sous chef at a Michelin-starred restaurant. Runs a food blog documenting his quest for the perfect taco.", icon: "briefcase" },
      { label: "Connection to couple", value: "The groom's cousin — tasked with judging the dessert table tonight (he takes this very seriously).", icon: "link" },
      { label: "Notable", value: "Grew up cooking with his grandmother in Mexico City. Recently did a fermentation workshop in Copenhagen — now experimenting with miso-aged meats.", icon: "star" },
      { label: "Good opener", value: "\"What's the best taco you've ever had?\" — he has very strong and very detailed opinions.", icon: "message" },
    ],
    interests: ["Cooking", "Travel", "Photography", "Fermentation", "Food Science"],
    intent: "Making Friends",
    relation: "Groom's Side",
    tableNumber: "8",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/cheftorres" },
    ],
    sparkConnection: "You both love culinary adventures and travel — Michael's global food knowledge and fermentation experiments would make for an unforgettable meal together.",
  },
  [USER_IDS[9]]: {
    displayName: "Jessica Liu",
    shortBio: "Architect who loves building LEGO in spare time",
    expandedBio: "Jessica is a licensed architect at a firm known for sustainable urban housing.",
    bioSections: [
      { label: "What they do", value: "Licensed architect specializing in sustainable urban housing. Leading a project on affordable micro-apartments.", icon: "briefcase" },
      { label: "Connection to couple", value: "Friends with the bride since architecture school — bonded over shared all-nighters in the design studio.", icon: "link" },
      { label: "Notable", value: "Apartment features a 6,000-piece LEGO Hogwarts Castle and a custom Sydney Opera House model. Debates whether LEGO counts as art.", icon: "star" },
      { label: "Good opener", value: "\"What's the most impressive thing you've built — in LEGO or in real life?\"", icon: "message" },
    ],
    interests: ["Art", "Gaming", "Nature", "Architecture", "LEGO"],
    intent: "Business Partnerships",
    relation: "Bride's Side",
    tableNumber: "3",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/jessicaliu" },
      { platform: "instagram", url: "https://instagram.com/jessbuilds" },
    ],
    sparkConnection: "You both appreciate the intersection of art and engineering — Jessica's architectural eye and playful LEGO builds suggest a kindred creative spirit.",
  },
  [USER_IDS[10]]: {
    displayName: "Robert Anderson",
    phoneticName: "ROB-ert",
    shortBio: "Retired teacher, now full-time gardener and grandpa",
    expandedBio: "Robert taught high school history for 35 years before retiring to grow heirloom tomatoes.",
    bioSections: [
      { label: "What they do", value: "Retired high school history teacher (35 yrs). Now full-time gardener — supplies vegetables to three neighborhood families.", icon: "briefcase" },
      { label: "Connection to couple", value: "The bride's uncle. Taught her to ride a bike and helped with college essays. Known her since birth.", icon: "link" },
      { label: "Notable", value: "Two-time county fair tomato competition winner. Civil War history buff with a personal library of 2,000+ books.", icon: "star" },
      { label: "Good opener", value: "\"What's the secret to growing great tomatoes?\" — he'll talk for hours and you won't mind.", icon: "message" },
    ],
    interests: ["Nature", "Reading", "Cooking", "History", "Gardening"],
    intent: "Just vibing ✌️",
    relation: "Family",
    tableNumber: "1",
    sparkConnection: "Robert's encyclopedic knowledge of history and gardening offers a grounding perspective — a conversation with him is a masterclass in patience and curiosity.",
  },
  [USER_IDS[11]]: {
    displayName: "Sofia Martinez",
    phoneticName: "so-FEE-ah",
    shortBio: "Dance instructor and event coordinator extraordinaire",
    expandedBio: "Sofia teaches Latin dance — salsa, bachata, and merengue — at a studio downtown.",
    bioSections: [
      { label: "What they do", value: "Latin dance instructor (salsa, bachata, merengue) and event coordinator. Choreographed flash mobs for 3 proposals.", icon: "briefcase" },
      { label: "Connection to couple", value: "Taught the couple their first dance — they clicked immediately and she became a friend.", icon: "link" },
      { label: "Notable", value: "Training for her first half-marathon. Passionate about mental health awareness through movement.", icon: "star" },
      { label: "Good opener", value: "\"Could you teach me a quick dance move?\" — she's warm and will absolutely say yes.", icon: "message" },
    ],
    interests: ["Music", "Fitness", "Art", "Dance", "Event Planning"],
    intent: "Making Friends",
    relation: "Vendor",
    tableNumber: "10",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/sofiadances" },
    ],
    sparkConnection: "You both value human connection through movement — Sofia's warmth and expertise in dance make her the perfect person to break the ice with anyone.",
  },
  [USER_IDS[12]]: {
    displayName: "William Brown",
    shortBio: "Marketing exec who dreams of sailing around the world",
    expandedBio: "William heads marketing at a consumer goods company but dreams of circumnavigating the globe by sailboat.",
    bioSections: [
      { label: "What they do", value: "Marketing head at a consumer goods company. Aspiring blue-water sailor — recently sailed San Diego to San Francisco.", icon: "briefcase" },
      { label: "Connection to couple", value: "Works with the groom. They've bonded over long business trips and a shared love of single malt scotch.", icon: "link" },
      { label: "Notable", value: "Watches 3+ movies per week with a meticulous Letterboxd profile. Always has a great documentary recommendation.", icon: "star" },
      { label: "Good opener", value: "\"Seen anything good lately?\" — he always has a pick, whether it's a film, a sailing route, or a whisky.", icon: "message" },
    ],
    interests: ["Travel", "Sports", "Movies", "Sailing", "Whisky"],
    intent: "Networking",
    relation: "Colleague",
    tableNumber: "7",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/williambrown" },
    ],
    sparkConnection: "You share a networking mindset and love of travel — William's sailing adventures and movie expertise make him a compelling conversation partner with broad interests.",
  },
  [USER_IDS[13]]: {
    displayName: "Olivia Taylor",
    shortBio: "Pediatric nurse with an infectious smile",
    expandedBio: "Olivia works in the NICU at a children's hospital, caring for premature and critically ill newborns.",
    bioSections: [
      { label: "What they do", value: "NICU nurse caring for premature newborns. Also an enthusiastic home baker specializing in elaborate layer cakes.", icon: "briefcase" },
      { label: "Connection to couple", value: "Friends with the bride since a study abroad program in Spain. Made her birthday cake last year — a 6-layer lemon raspberry creation people still talk about.", icon: "link" },
      { label: "Notable", value: "Maintains a rooftop herb garden. Quietly one of the funniest people at any gathering.", icon: "star" },
      { label: "Good opener", value: "\"What's the most elaborate cake you've ever made?\" or ask for her buttercream secret.", icon: "message" },
    ],
    interests: ["Reading", "Cooking", "Nature", "Baking", "Gardening"],
    intent: "Just vibing ✌️",
    relation: "Bride's Side",
    tableNumber: "2",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/oliviataylor" },
    ],
    sparkConnection: "Olivia's warmth and humor make her instantly approachable — her passion for baking and gardening reveals a nurturing spirit that draws people in naturally.",
  },
  [USER_IDS[14]]: {
    displayName: "Daniel Lee",
    shortBio: "Startup founder, coffee addict, amateur astronomer",
    expandedBio: "Daniel founded a company that builds AI tools for small business accounting.",
    bioSections: [
      { label: "What they do", value: "Founded an AI accounting startup — pivoted twice, now manages a team of 40. Roasts his own coffee beans.", icon: "briefcase" },
      { label: "Connection to couple", value: "Met the groom at a startup accelerator. They've been weekly accountability partners ever since, meeting over coffee.", icon: "link" },
      { label: "Notable", value: "Owns a 10\" Dobsonian telescope and hosts rooftop star-gazing nights. Can explain Ethiopian Yirgacheffe vs Guatemalan Antigua in vivid detail.", icon: "star" },
      { label: "Good opener", value: "\"What's the best coffee you've ever roasted?\" or \"Seen anything amazing through your telescope lately?\"", icon: "message" },
    ],
    interests: ["Tech", "Photography", "Travel", "Astronomy", "Coffee"],
    intent: "Networking with founders",
    relation: "Groom's Side",
    tableNumber: "5",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/daniellee" },
      { platform: "instagram", url: "https://instagram.com/danielstars" },
    ],
    sparkConnection: "You're both founders navigating the startup journey — Daniel's experience pivoting twice and his love for astronomy offer unique perspectives on resilience and wonder.",
  },
  [USER_IDS[15]]: {
    displayName: "Emma White",
    shortBio: "Fashion designer turning vintage into modern art",
    expandedBio: "Emma runs a sustainable fashion label that upcycles vintage textiles into contemporary pieces.",
    bioSections: [
      { label: "What they do", value: "Runs a sustainable fashion label upcycling vintage textiles. Featured in Vogue Sustainability, capsule collection with a major retailer.", icon: "briefcase" },
      { label: "Connection to couple", value: "Met them through Emily (interior designer, Table 3). Bonded over a shared commitment to sustainability.", icon: "link" },
      { label: "Notable", value: "Sources fabrics from estate sales across Europe. Can tell the history of a textile by touch. Sketches designs on her iPad during flights.", icon: "star" },
      { label: "Good opener", value: "\"What's the most interesting vintage piece you've ever found?\"", icon: "message" },
    ],
    interests: ["Art", "Music", "Movies", "Fashion", "Sustainability"],
    intent: "Looking for Collaborators",
    relation: "Mutual Friend",
    tableNumber: "4",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/emmawhite" },
    ],
    sparkConnection: "You both champion sustainability and creative expression — Emma's ability to find beauty in forgotten materials mirrors a shared philosophy about giving things new life.",
  },
  [USER_IDS[16]]: {
    displayName: "Christopher Davis",
    shortBio: "Former athlete now coaching youth basketball",
    expandedBio: "Christopher played Division I basketball in college and briefly pursued a professional career overseas.",
    bioSections: [
      { label: "What they do", value: "Former D1 basketball player, now runs a youth academy emphasizing character development alongside athletic skill.", icon: "briefcase" },
      { label: "Connection to couple", value: "Groom's best friend since they were high school teammates. Served as a groomsman.", icon: "link" },
      { label: "Notable", value: "Streams NBA 2K on Twitch with a surprisingly large following. Passionate about mentorship and coaching philosophy.", icon: "star" },
      { label: "Good opener", value: "\"What's the most important thing sports taught you?\" — he has a deeply thoughtful answer.", icon: "message" },
    ],
    interests: ["Sports", "Fitness", "Gaming", "Coaching", "Mentorship"],
    intent: "Learning & Mentorship",
    relation: "Groom's Side",
    tableNumber: "6",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/christopherdavis" },
    ],
    sparkConnection: "You both believe in mentorship and developing potential in others — Christopher's coaching philosophy and passion for character development align with your growth mindset.",
  },
  [USER_IDS[17]]: {
    displayName: "Ava Thompson",
    phoneticName: "AY-vah",
    shortBio: "Environmental scientist saving one reef at a time",
    expandedBio: "Ava is a marine biologist who specializes in coral reef restoration in the Caribbean.",
    bioSections: [
      { label: "What they do", value: "Marine biologist — coral reef restoration in the Caribbean. Published in Nature and Marine Ecology. ~4 months/year underwater.", icon: "briefcase" },
      { label: "Connection to couple", value: "Became friends with the bride during a volunteer trip to Costa Rica relocating sea turtle nests.", icon: "link" },
      { label: "Notable", value: "Accomplished underwater photographer with gallery exhibitions. Has given TEDx talks on ocean literacy and reef health.", icon: "star" },
      { label: "Good opener", value: "\"What's the most beautiful thing you've seen underwater?\" — prepare for a genuinely moving answer.", icon: "message" },
    ],
    interests: ["Nature", "Travel", "Photography", "Marine Biology", "Conservation"],
    intent: "Making Friends",
    relation: "Bride's Side",
    tableNumber: "2",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/avathompson" },
      { platform: "instagram", url: "https://instagram.com/avareefs" },
    ],
    sparkConnection: "You share a deep love for nature and photography — Ava's underwater world and conservation work offer a perspective that will expand how you see the planet.",
  },
  [USER_IDS[18]]: {
    displayName: "Benjamin Garcia",
    shortBio: "Music producer and vinyl collector since age 12",
    expandedBio: "Benjamin is an independent music producer who has worked with emerging artists across genres.",
    bioSections: [
      { label: "What they do", value: "Independent music producer — lo-fi hip-hop to indie folk. Teaches production workshops for teens in underserved neighborhoods.", icon: "briefcase" },
      { label: "Connection to couple", value: "Knows both through the local music scene. Has DJ'd at several of their house parties.", icon: "link" },
      { label: "Notable", value: "Vinyl collection of 3,000+ records, started at age 12 with his dad's soul and funk crate. Has a home studio.", icon: "star" },
      { label: "Good opener", value: "\"What's the rarest vinyl you own?\" — he can trace any beat's lineage back to its roots.", icon: "message" },
    ],
    interests: ["Music", "Tech", "Art", "Vinyl", "Production"],
    intent: "Looking for Collaborators",
    relation: "Mutual Friend",
    tableNumber: "9",
    sparkConnection: "You both live for creative collaboration — Benjamin's deep musical roots and community teaching work suggest a kindred spirit who builds bridges through art.",
  },
  [USER_IDS[19]]: {
    displayName: "Mia Jackson",
    shortBio: "Book editor who finished 100 novels last year",
    expandedBio: "Mia is a senior editor at a publishing house where she specializes in literary fiction and debut novels.",
    bioSections: [
      { label: "What they do", value: "Senior editor at a publishing house — literary fiction and debut novels. Hit her 100-book Goodreads goal by October.", icon: "briefcase" },
      { label: "Connection to couple", value: "Met the bride at a book club they both still attend monthly.", icon: "link" },
      { label: "Notable", value: "Can recommend the perfect book from a 5-minute conversation. Runs 'cookbook clubs' where friends cook from the same book and compare.", icon: "star" },
      { label: "Good opener", value: "\"What should I read next?\" — tell her your mood, she'll nail the recommendation.", icon: "message" },
    ],
    interests: ["Reading", "Movies", "Cooking", "Publishing", "Book Clubs"],
    intent: "Networking",
    relation: "Bride's Side",
    tableNumber: "3",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/miareads" },
    ],
    sparkConnection: "Mia's superpower is matching people with the perfect book — her editorial instincts and love of storytelling make every conversation feel personally curated.",
  },
  [USER_IDS[20]]: {
    displayName: "Alexander Wright",
    shortBio: "Pilot who has visited 47 countries and counting",
    expandedBio: "Alexander is a commercial airline pilot who has turned his career into a lifestyle.",
    bioSections: [
      { label: "What they do", value: "Commercial airline pilot — 47 countries visited and counting. Collects vintage aviation maps from the 1930s.", icon: "briefcase" },
      { label: "Connection to couple", value: "The groom's older brother. Has watched the couple's relationship blossom from the very first date.", icon: "link" },
      { label: "Notable", value: "Coaches a youth soccer team. Volunteers with an org giving first flights to kids who've never been on an airplane.", icon: "star" },
      { label: "Good opener", value: "\"What's the most beautiful approach you've ever flown?\" — prepare for a genuinely moving answer.", icon: "message" },
    ],
    interests: ["Travel", "Photography", "Sports", "Aviation", "Volunteering"],
    intent: "Just vibing ✌️",
    relation: "Family",
    tableNumber: "1",
    sparkConnection: "You both love exploring the world and giving back — Alexander's volunteer flying program and global perspective make him someone whose stories will genuinely inspire you.",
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
    const lastProximityAt = new Date(now.getTime() - (user.timeRemaining || 60) * 1000);
    
    return {
      id: user.id,
      event_id: TEST_EVENT.id,
      user_id: user.id,
      relation_to_couple: profile?.relation?.toLowerCase().replace(/['\s]/g, "_") || "other",
      table_number: profile?.tableNumber || null,
      checked_in_at: new Date().toISOString(),
      last_proximity_at: lastProximityAt.toISOString(),
      distance: user.distance, // 0-1 normalized distance
      profiles: {
        display_name: profile?.displayName || user.name,
        phonetic_name: profile?.phoneticName || null,
        short_bio: profile?.shortBio || null,
        expanded_bio: profile?.expandedBio || null,
        bio_sections: profile?.bioSections || null,
        interests: profile?.interests || [],
        photo_url: null,
        social_links: profile?.socialLinks || null,
        intent: profile?.intent || null,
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
