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
  expandedBio: string;
  interests: string[];
  relation: string;
  tableNumber?: string;
  socialLinks?: { platform: "linkedin" | "instagram"; url: string }[];
}> = {
  "user-1": {
    displayName: "Sarah Chen",
    phoneticName: "SAH-rah CHEN",
    shortBio: "Wedding planner & travel enthusiast. Love finding hidden gems!",
    expandedBio: "Sarah runs a boutique wedding planning studio in San Francisco, specializing in multicultural ceremonies. She's planned over 200 weddings across 15 countries and has a knack for pairing the right vendors with each couple's unique style. When she's not coordinating seating charts, she's diving into street food markets in Southeast Asia. She met the bride during a destination wedding in Bali and they've been close friends since. Ask her about her favorite hole-in-the-wall restaurant in any major city — she has a running list of over 500.",
    interests: ["Travel", "Photography", "Cooking", "Wine Tasting", "Hiking"],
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
    expandedBio: "Marcus co-founded a fintech startup that helps small businesses manage cash flow. He went to college with the groom and they were roommates freshman year — a fact the groom still brings up whenever Marcus's cooking experiments set off smoke alarms. Outside of work, Marcus plays tenor saxophone in a local jazz quartet that performs at wine bars around the city. He's also an avid home cook who's been perfecting his smoked brisket recipe for three years running. Great person to talk to about startups, barbecue techniques, or Miles Davis deep cuts.",
    interests: ["Tech", "Music", "Cooking", "Jazz", "Entrepreneurship"],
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
    expandedBio: "Emily runs a sustainable interior design practice that focuses on reclaimed materials and biophilic design. She's been featured in Dwell and Architectural Digest for her work converting a 1920s warehouse into affordable artist studios. She knows both the bride and groom through a community garden project they all volunteered at. Emily is the kind of person who can tell you the species of every plant in the room and the story behind each piece of furniture. If you're thinking about redecorating or just want to geek out about mid-century modern design, she's your person.",
    interests: ["Art", "Nature", "Reading", "Sustainability", "Design"],
    relation: "Mutual Friend",
    tableNumber: "3",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/emilydesigns" },
    ],
  },
  "user-4": {
    displayName: "David Kim",
    shortBio: "Software engineer by day, rock climber by weekend",
    expandedBio: "David is a senior engineer at a well-known robotics company where he works on computer vision systems. He and the groom bonded over their shared obsession with bouldering at the local climbing gym, where they've been weekend regulars for five years. David has climbed in Yosemite, Joshua Tree, and Fontainebleau, and he's training for a multi-pitch route in Patagonia next year. He also builds custom mechanical keyboards as a hobby and can talk at length about switch types and keycap profiles. If you're into outdoor adventures, tech, or tactile hobbies, David is a great conversation partner.",
    interests: ["Tech", "Fitness", "Gaming", "Rock Climbing", "Keyboards"],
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
    expandedBio: "Priya is in her final year of residency in pediatrics and moonlights as a certified yoga instructor on her rare days off. She and the bride were college roommates and have traveled together to twelve countries. Priya reads about 60 books a year — mostly literary fiction and medical memoirs — and runs a small book club with friends from med school. She's also deeply involved in a nonprofit that provides free health screenings in underserved communities. Ask her for a book recommendation or her take on work-life balance — she has thoughtful answers to both.",
    interests: ["Reading", "Fitness", "Travel", "Yoga", "Medicine"],
    relation: "Bride's Side",
    tableNumber: "2",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/priyapatel" },
    ],
  },
  "user-6": {
    displayName: "James Wilson",
    shortBio: "Financial analyst with a secret love for karaoke",
    expandedBio: "James works in private equity and is the kind of numbers person who genuinely enjoys building spreadsheet models on weekends. But his real passion is karaoke — he's competed in amateur competitions and his go-to song is 'Don't Stop Believin'.' He's been friends with the groom since high school, and they still play in the same fantasy football league they started at 16. James is also a devoted sports fan who has visited 22 MLB stadiums and counting. If you want to talk markets, fantasy sports, or need a karaoke duet partner later tonight, James is your guy.",
    interests: ["Music", "Sports", "Movies", "Finance", "Karaoke"],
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
    expandedBio: "Aisha is an independent documentary filmmaker whose work focuses on diaspora communities and the stories that bind them. Her most recent short film screened at Tribeca and SXSW. She met the couple through a mutual friend at a film screening and has since become part of their close circle. Aisha has a gift for asking the kind of questions that make people open up — she says it's her filmmaker instinct. She's also a talented portrait photographer and often shoots candid moments at gatherings like this. If you're curious about storytelling, filmmaking, or just want a genuinely engaging conversation, find Aisha.",
    interests: ["Movies", "Photography", "Art", "Storytelling", "Culture"],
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
    expandedBio: "Michael is a sous chef at a Michelin-starred restaurant and runs a popular food blog documenting his quest to find the perfect taco in every city he visits. He grew up cooking alongside his grandmother in Mexico City and credits her with his obsession with fresh masa. He's the groom's cousin and has been tasked with judging the dessert table tonight (a role he takes very seriously). Michael recently completed a fermentation workshop in Copenhagen and is now experimenting with miso-aged meats. Talk to him about food, travel, or the science of flavor — he lights up about all three.",
    interests: ["Cooking", "Travel", "Photography", "Fermentation", "Food Science"],
    relation: "Groom's Side",
    tableNumber: "8",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/cheftorres" },
    ],
  },
  "user-9": {
    displayName: "Jessica Liu",
    shortBio: "Architect who loves building LEGO in spare time",
    expandedBio: "Jessica is a licensed architect at a firm known for sustainable urban housing. She's currently leading a project to design affordable micro-apartments that feel spacious through clever use of light and storage. In her downtime, she builds elaborate LEGO sets — her apartment features a 6,000-piece Hogwarts Castle and a custom model of the Sydney Opera House. She's been friends with the bride since architecture school and they bonded over shared all-nighters in the design studio. If you appreciate thoughtful design, clever spatial solutions, or have ever debated whether LEGO counts as art, Jessica is a must-meet.",
    interests: ["Art", "Gaming", "Nature", "Architecture", "LEGO"],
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
    expandedBio: "Robert taught high school history for 35 years before retiring and discovering that his true calling was growing heirloom tomatoes. He's the bride's uncle and has known her since she was born — he's the one who taught her to ride a bike and helped her with college essays. Robert maintains a quarter-acre garden that supplies vegetables to three families in the neighborhood and has won the county fair's tomato competition twice. He's also a Civil War history buff with a personal library of over 2,000 books. Don't let the quiet demeanor fool you — get him talking about Gettysburg or composting and he won't stop.",
    interests: ["Nature", "Reading", "Cooking", "History", "Gardening"],
    relation: "Family",
    tableNumber: "1",
  },
  "user-11": {
    displayName: "Sofia Martinez",
    phoneticName: "so-FEE-ah",
    shortBio: "Dance instructor and event coordinator extraordinaire",
    expandedBio: "Sofia teaches Latin dance — salsa, bachata, and merengue — at a studio downtown and coordinates events on the side. She's choreographed flash mobs for three marriage proposals and organized cultural festivals for the city. Tonight she might be the one who gets the dance floor going. She met the couple when she taught them their first dance, and they clicked immediately. Sofia is also training for her first half-marathon and is passionate about mental health awareness through movement. If you want to learn a quick dance step or hear about the connection between rhythm and wellbeing, Sofia is incredibly warm and welcoming.",
    interests: ["Music", "Fitness", "Art", "Dance", "Event Planning"],
    relation: "Vendor",
    tableNumber: "10",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/sofiadances" },
    ],
  },
  "user-12": {
    displayName: "William Brown",
    shortBio: "Marketing exec who dreams of sailing around the world",
    expandedBio: "William heads marketing at a consumer goods company but his real dream is to circumnavigate the globe by sailboat. He's been taking sailing lessons for two years and recently completed a coastal passage from San Diego to San Francisco. He works with the groom and they've bonded over long business trips and a shared appreciation for single malt scotch. William is also a film buff who watches at least three movies a week and maintains a detailed Letterboxd profile. He's the person at the table who always has an interesting recommendation — whether it's a documentary, a sailing route, or a whisky.",
    interests: ["Travel", "Sports", "Movies", "Sailing", "Whisky"],
    relation: "Colleague",
    tableNumber: "7",
    socialLinks: [
      { platform: "linkedin", url: "https://linkedin.com/in/williambrown" },
    ],
  },
  "user-13": {
    displayName: "Olivia Taylor",
    shortBio: "Pediatric nurse with an infectious smile",
    expandedBio: "Olivia works in the NICU at a children's hospital, caring for premature and critically ill newborns. She says it's the hardest and most rewarding job she's ever had. Outside of work, she's an enthusiastic home baker who specializes in elaborate layer cakes — she made the bride's birthday cake last year, a six-layer lemon raspberry creation that people still talk about. She and the bride have been friends since a study abroad program in Spain. Olivia also tends a rooftop herb garden and is quietly one of the funniest people at any gathering. Ask her about her craziest shift story or her secret to perfect buttercream.",
    interests: ["Reading", "Cooking", "Nature", "Baking", "Gardening"],
    relation: "Bride's Side",
    tableNumber: "2",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/oliviataylor" },
    ],
  },
  "user-14": {
    displayName: "Daniel Lee",
    shortBio: "Startup founder, coffee addict, amateur astronomer",
    expandedBio: "Daniel founded a company that builds AI tools for small business accounting. He's a serial entrepreneur who pivoted twice before finding product-market fit and now manages a team of 40. He and the groom met at a startup accelerator and have been accountability partners ever since, meeting weekly for coffee to review each other's goals. Daniel is also a passionate amateur astronomer who owns a 10-inch Dobsonian telescope and hosts star-gazing nights on his building's rooftop. He roasts his own coffee beans and can explain the difference between Ethiopian Yirgacheffe and Guatemalan Antigua in vivid detail. A great person to talk to about ambition, astronomy, or artisanal coffee.",
    interests: ["Tech", "Photography", "Travel", "Astronomy", "Coffee"],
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
    expandedBio: "Emma runs a sustainable fashion label that upcycles vintage textiles into contemporary pieces. Her work has been featured in Vogue Sustainability and she recently did a capsule collection with a major retailer. She met the bride and groom through Emily (the interior designer at Table 3) and they bonded over a shared commitment to sustainability. Emma sources fabrics from estate sales and vintage shops across Europe and can tell you the history of a textile just by touching it. She's also a talented illustrator who sketches fashion designs on her iPad during long flights. If fashion, sustainability, or creative entrepreneurship interests you, Emma is a fascinating person to connect with.",
    interests: ["Art", "Music", "Movies", "Fashion", "Sustainability"],
    relation: "Mutual Friend",
    tableNumber: "4",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/emmawhite" },
    ],
  },
  "user-16": {
    displayName: "Christopher Davis",
    shortBio: "Former athlete now coaching youth basketball",
    expandedBio: "Christopher played Division I basketball in college and briefly pursued a professional career overseas before returning home to coach at his old high school. He now runs a youth basketball academy that emphasizes character development alongside athletic skill. He's been the groom's best friend since they were teammates in high school and served as one of the groomsmen. Christopher is also into gaming — he streams NBA 2K on Twitch and has a surprisingly large following. He's passionate about mentorship and loves talking about coaching philosophy, the mental side of sports, and how competition builds resilience.",
    interests: ["Sports", "Fitness", "Gaming", "Coaching", "Mentorship"],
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
    expandedBio: "Ava is a marine biologist who specializes in coral reef restoration in the Caribbean. She spends about four months a year underwater, literally, and has been published in Nature and Marine Ecology journals. She and the bride became friends during a volunteer trip to Costa Rica where they helped relocate sea turtle nests. Ava is also an accomplished underwater photographer whose images have been exhibited in galleries. She's passionate about ocean literacy and has given TEDx talks about why healthy reefs matter for everyone, not just marine life. If you care about the environment, love the ocean, or just want to hear incredible stories from the deep, Ava is unforgettable.",
    interests: ["Nature", "Travel", "Photography", "Marine Biology", "Conservation"],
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
    expandedBio: "Benjamin is an independent music producer who has worked with emerging artists across genres — from lo-fi hip-hop to indie folk. He started collecting vinyl records at 12 when his dad gave him a crate of old soul and funk albums, and his collection now numbers over 3,000. He knows both the bride and groom through the local music scene and has DJ'd at several of their house parties. Benjamin has a home studio where he produces tracks and teaches music production workshops for teenagers in underserved neighborhoods. He's the person who always has the perfect song recommendation and can trace the lineage of any beat back to its roots.",
    interests: ["Music", "Tech", "Art", "Vinyl", "Production"],
    relation: "Mutual Friend",
    tableNumber: "9",
  },
  "user-19": {
    displayName: "Mia Jackson",
    shortBio: "Book editor who finished 100 novels last year",
    expandedBio: "Mia is a senior editor at a publishing house where she specializes in literary fiction and debut novels. She reads voraciously — her Goodreads goal of 100 books last year was hit by October. She and the bride met at a book club that they both still attend monthly. Mia has an incredible talent for recommending the perfect book based on a five-minute conversation about your mood and what's going on in your life. She's also a secret foodie who organizes 'cookbook clubs' where friends cook from the same cookbook and compare results. If you're looking for your next great read or want to talk about the state of contemporary fiction, Mia is the person you need to meet.",
    interests: ["Reading", "Movies", "Cooking", "Publishing", "Book Clubs"],
    relation: "Bride's Side",
    tableNumber: "3",
    socialLinks: [
      { platform: "instagram", url: "https://instagram.com/miareads" },
    ],
  },
  "user-20": {
    displayName: "Alexander Wright",
    shortBio: "Pilot who has visited 47 countries and counting",
    expandedBio: "Alexander is a commercial airline pilot who has turned his career into a lifestyle — he's visited 47 countries and has stories from each one. He's the groom's older brother and has watched the couple's relationship blossom from the very first date. Alexander collects vintage aviation maps and has framed originals from the 1930s in his apartment. When he's not flying, he coaches a youth soccer team and volunteers with an organization that gives first flights to kids who have never been on an airplane. He's a natural storyteller with an easy laugh, and if you ask him about the most beautiful approach he's ever flown, prepare for a genuinely moving answer.",
    interests: ["Travel", "Photography", "Sports", "Aviation", "Volunteering"],
    relation: "Family",
    tableNumber: "1",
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
    // Set last_proximity_at to simulate how long ago they entered proximity
    // Use timeRemaining as "seconds ago they arrived" for the count-up timer
    const lastProximityAt = new Date(now.getTime() - (user.timeRemaining || 60) * 1000);
    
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
        expanded_bio: profile?.expandedBio || null,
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
