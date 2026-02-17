import { useState, useEffect } from "react";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { supabase } from "@/integrations/supabase/client";
import { User, Linkedin, Instagram, Sparkles, Heart, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { SIMULATED_PROFILES } from "@/data/simulatedNearby";
import { ExpandedProfileCard } from "@/components/nearby/ExpandedProfileCard";
import { SparkConnectionSection } from "@/components/nearby/SparkConnectionSection";
import { CountdownBadge } from "@/components/saved/CountdownBadge";

interface SavedContact {
  id: string;
  saved_user_id: string;
  display_name: string;
  short_bio: string | null;
  interests: string[] | null;
  intent: string | null;
  event_id: string;
  created_at: string;
}

function getSocialLinks(userId: string) {
  const profile = SIMULATED_PROFILES[userId];
  return profile?.socialLinks || null;
}

function getProfileSections(userId: string) {
  const profile = SIMULATED_PROFILES[userId];
  return profile?.bioSections || null;
}

function getSparkConnection(userId: string) {
  const profile = SIMULATED_PROFILES[userId];
  return profile?.sparkConnection || null;
}

function isExpired(createdAt: string, hours = 48) {
  return Date.now() > new Date(createdAt).getTime() + hours * 60 * 60 * 1000;
}

export default function SavedPeople() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<SavedContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Demo contacts with staggered created_at times to show countdown variety
  const demoContacts: SavedContact[] = [
    { id: "demo-1", saved_user_id: "00000000-0000-4000-a000-000000000001", display_name: "Sarah Chen", short_bio: "Wedding planner & travel enthusiast", interests: ["Travel", "Photography", "Cooking"], intent: "Networking", event_id: "demo", created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
    { id: "demo-2", saved_user_id: "00000000-0000-4000-a000-000000000007", display_name: "Aisha Mohammed", short_bio: "Documentary filmmaker exploring human connections", interests: ["Movies", "Photography", "Art"], intent: "Looking for Collaborators", event_id: "demo", created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString() },
    { id: "demo-3", saved_user_id: "00000000-0000-4000-a000-000000000004", display_name: "David Kim", short_bio: "Software engineer by day, rock climber by weekend", interests: ["Tech", "Fitness", "Rock Climbing"], intent: "Making Friends", event_id: "demo", created_at: new Date(Date.now() - 42 * 60 * 60 * 1000).toISOString() },
  ];

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("saved_contacts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data && data.length > 0) {
      setContacts(data);
    }
    setLoading(false);
  };

  const allContacts = contacts.length > 0 ? contacts : demoContacts;
  const activeContacts = allContacts.filter(c => !isExpired(c.created_at));
  const expiredContacts = allContacts.filter(c => isExpired(c.created_at));

  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-6 max-w-lg mx-auto">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Heart className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Saved People</h1>
              <p className="text-foreground/60 text-sm drop-shadow-sm">
                {activeContacts.length} {activeContacts.length === 1 ? "person" : "people"} saved
              </p>
            </div>
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <MobileCard key={i} className="p-4">
                <div className="flex gap-3">
                  <div className="w-12 h-12 rounded-full bg-muted animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted animate-pulse rounded w-1/3" />
                    <div className="h-3 bg-muted animate-pulse rounded w-2/3" />
                  </div>
                </div>
              </MobileCard>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && activeContacts.length === 0 && expiredContacts.length === 0 && (
          <MobileCard className="p-8 text-center">
            <User className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-1">No saved people yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              When you meet someone interesting at an event, tap "Save Info" on their profile to add them here.
            </p>
          </MobileCard>
        )}

        {/* Active contacts */}
        {!loading && activeContacts.length > 0 && (
          <div className="space-y-3">
            {activeContacts.map((contact, index) => (
              <SavedContactCard
                key={contact.id}
                contact={contact}
                index={index}
                isExpanded={expandedId === contact.id}
                onToggle={() => setExpandedId(expandedId === contact.id ? null : contact.id)}
              />
            ))}
          </div>
        )}

        {/* Expired (faded) contacts */}
        {!loading && expiredContacts.length > 0 && (
          <div className="space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/50">Expired</p>
            {expiredContacts.map((contact, index) => (
              <div key={contact.id} className="opacity-40 pointer-events-none">
                <SavedContactCard
                  contact={contact}
                  index={index}
                  isExpanded={false}
                  onToggle={() => {}}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}

function SavedContactCard({
  contact,
  index,
  isExpanded,
  onToggle,
}: {
  contact: SavedContact;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const socialLinks = getSocialLinks(contact.saved_user_id);
  const sections = getProfileSections(contact.saved_user_id);
  const sparkConnection = getSparkConnection(contact.saved_user_id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <MobileCard className="overflow-hidden transition-all duration-200">
        {/* Main row */}
        <button
          onClick={onToggle}
          className="w-full flex items-center gap-3 p-4 text-left"
        >
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-semibold text-primary">
              {contact.display_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground text-sm">{contact.display_name}</h3>
              <CountdownBadge createdAt={contact.created_at} />
            </div>
            {contact.short_bio && (
              <p className="text-xs text-muted-foreground truncate">{contact.short_bio}</p>
            )}
            {contact.intent && (
              <div className="flex items-center gap-1 mt-1">
                <Sparkles className="w-3 h-3 text-primary" />
                <span className="text-[11px] text-primary font-medium">{contact.intent}</span>
              </div>
            )}
          </div>

          {/* Social links quick access */}
          {socialLinks && socialLinks.length > 0 && (
            <div className="flex gap-1 flex-shrink-0">
              {socialLinks.map((link) => (
                <a
                  key={link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={`p-2 rounded-lg transition-colors ${
                    link.platform === "linkedin"
                      ? "text-[#0A66C2] hover:bg-[#0A66C2]/10"
                      : "text-[#E4405F] hover:bg-[#E4405F]/10"
                  }`}
                  aria-label={`${contact.display_name}'s ${link.platform}`}
                >
                  {link.platform === "linkedin" ? (
                    <Linkedin className="w-4 h-4" />
                  ) : (
                    <Instagram className="w-4 h-4" />
                  )}
                </a>
              ))}
            </div>
          )}
        </button>

        {/* Expand indicator */}
        {!isExpanded && (
          <div className="flex justify-center pb-2 -mt-1">
            <motion.div
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="flex items-center gap-1 text-[10px] text-muted-foreground/60"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </motion.div>
          </div>
        )}

        {/* Expanded detail */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3">
                {/* Interests */}
                {contact.interests && contact.interests.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Interests</p>
                    <div className="flex flex-wrap gap-1.5">
                      {contact.interests.map((interest) => (
                        <span
                          key={interest}
                          className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-primary/10 text-primary"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bio sections — using ExpandedProfileCard for consistency */}
                {sections && sections.length > 0 && (
                  <ExpandedProfileCard sections={sections} />
                )}

                {/* Spark Connection */}
                {sparkConnection && (
                  <SparkConnectionSection connectionReason={sparkConnection} />
                )}

                {/* Social links row */}
                {socialLinks && socialLinks.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Connect</p>
                    <div className="flex gap-2">
                      {socialLinks.map((link) => (
                        <a
                          key={link.platform}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                            link.platform === "linkedin"
                              ? "bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2]/20"
                              : "bg-[#E4405F]/10 text-[#E4405F] hover:bg-[#E4405F]/20"
                          }`}
                        >
                          {link.platform === "linkedin" ? (
                            <Linkedin className="w-4 h-4" />
                          ) : (
                            <Instagram className="w-4 h-4" />
                          )}
                          <span className="capitalize">{link.platform}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </MobileCard>
    </motion.div>
  );
}
