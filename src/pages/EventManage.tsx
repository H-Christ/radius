import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { MobileInput } from "@/components/ui/MobileInput";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft, Users, Send, QrCode, Copy, Play, Square, UserPlus,
  FileSpreadsheet, X, Plus, Link2, BarChart3, MessageSquare,
  Calendar, MapPin, Clock, CheckCircle2, AlertCircle, Mail, Phone, Sparkles,
  ShieldCheck, Activity, Fingerprint
} from "lucide-react";
import { ConsentAuditPanel } from "@/components/host/ConsentAuditPanel";
import { InsightsPanel } from "@/components/host/InsightsPanel";
import { EncounterVerificationToggle } from "@/components/host/EncounterVerificationToggle";
import { EventStatsPanel } from "@/components/host/EventStatsPanel";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { getUserFriendlyError } from "@/lib/errorHandler";
import Papa from "papaparse";

type EventDetail = {
  id: string;
  name: string;
  date: string;
  venue: string | null;
  event_type: string | null;
  status: string | null;
  description: string | null;
  event_code: string | null;
  share_url: string | null;
  host_id: string | null;
};

type Guest = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  source: string;
  tags: string[];
  invite_status: string;
  check_in_time: string | null;
  joined_at: string | null;
};

type Analytics = {
  total_invited: number;
  total_joined: number;
  total_checked_in: number;
  connections_made: number;
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  pre_event: "Pre-Event",
  live: "🔴 Live",
  wrapped: "Wrapped",
  archived: "Archived",
};

export default function EventManage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manual add form
  const [showAddForm, setShowAddForm] = useState(false);
  const [manualFirst, setManualFirst] = useState("");
  const [manualLast, setManualLast] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualPhone, setManualPhone] = useState("");

  // Broadcast
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState("");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
      if (!session) navigate("/auth");
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session) navigate("/auth");
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user && eventId) fetchAll();
  }, [user, eventId]);

  const fetchAll = async () => {
    try {
      const [eventRes, guestsRes, analyticsRes] = await Promise.all([
        supabase.from("events").select("*").eq("id", eventId!).single(),
        supabase.from("guests").select("*").eq("event_id", eventId!).order("created_at", { ascending: false }),
        supabase.from("event_analytics").select("*").eq("event_id", eventId!).maybeSingle(),
      ]);

      if (eventRes.error) throw eventRes.error;
      setEvent(eventRes.data);
      setGuests(guestsRes.data || []);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus: string) => {
    try {
      const { error } = await supabase
        .from("events")
        .update({ status: newStatus as any })
        .eq("id", eventId!);
      if (error) throw error;
      setEvent((prev) => prev ? { ...prev, status: newStatus } : null);
      toast.success(`Event is now ${statusLabels[newStatus]}`);
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    }
  };

  const handleAddGuest = async () => {
    if (!manualEmail && !manualPhone) {
      toast.error("Please provide an email or phone");
      return;
    }
    try {
      const { error } = await supabase.from("guests").insert({
        event_id: eventId!,
        first_name: manualFirst || null,
        last_name: manualLast || null,
        email: manualEmail || null,
        phone: manualPhone || null,
        source: "manual" as any,
        invite_status: "pending" as any,
      });
      if (error) throw error;
      toast.success("Guest added!");
      setManualFirst(""); setManualLast(""); setManualEmail(""); setManualPhone("");
      setShowAddForm(false);
      fetchAll();
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    }
  };

  const handleRemoveGuest = async (guestId: string) => {
    try {
      const { error } = await supabase.from("guests").delete().eq("id", guestId);
      if (error) throw error;
      setGuests((prev) => prev.filter((g) => g.id !== guestId));
      toast.success("Guest removed");
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows: any[] = [];
        for (const row of results.data as any[]) {
          const email = row["Email"] || row["email"] || "";
          const phone = row["Phone"] || row["phone"] || "";
          if (!email && !phone) continue;
          rows.push({
            event_id: eventId!,
            first_name: row["First Name"] || row["first_name"] || null,
            last_name: row["Last Name"] || row["last_name"] || null,
            email: email || null,
            phone: phone || null,
            source: "csv" as any,
            tags: (row["Group"] || row["Tag"] || "").split(",").map((t: string) => t.trim()).filter(Boolean),
            invite_status: "pending" as any,
          });
        }
        if (rows.length > 0) {
          const { error } = await supabase.from("guests").insert(rows);
          if (error) toast.error(getUserFriendlyError(error));
          else { toast.success(`Imported ${rows.length} guests`); fetchAll(); }
        } else {
          toast.error("No valid guests found in file");
        }
      },
      error: () => toast.error("Failed to parse file"),
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCopyLink = () => {
    const link = event?.share_url
      ? `${window.location.origin}/join/${event.share_url}`
      : `${window.location.origin}/join/${event?.event_code || eventId}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copied!");
  };

  const inviteStatusIcon = (status: string) => {
    switch (status) {
      case "joined": return <CheckCircle2 className="w-4 h-4 text-success" />;
      case "sent": case "delivered": return <Mail className="w-4 h-4 text-primary" />;
      default: return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  if (loading) {
    return (
      <MobileLayout showNav={false}>
        <div className="flex justify-center items-center min-h-screen">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </MobileLayout>
    );
  }

  if (!event) {
    return (
      <MobileLayout showNav={false}>
        <div className="px-5 py-6 text-center">
          <p className="text-muted-foreground">Event not found</p>
          <MobileButton variant="primary" onClick={() => navigate("/host")} className="mt-4">Back to Dashboard</MobileButton>
        </div>
      </MobileLayout>
    );
  }

  const checkedInCount = guests.filter((g) => g.check_in_time).length;
  const sentCount = guests.filter((g) => g.invite_status !== "pending").length;

  return (
    <MobileLayout showNav={false}>
      <div className="min-h-screen px-5 py-6 max-w-lg mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/host")}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-muted/50 active:scale-95 transition-transform touch-target"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold truncate">{event.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <Chip
                variant={event.status === "live" ? "success" : event.status === "pre_event" ? "primary" : "default"}
                size="sm"
              >
                {event.status === "live" && <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse mr-1" />}
                {statusLabels[event.status || "draft"]}
              </Chip>
              <span className="text-xs text-muted-foreground">
                {format(new Date(event.date), "MMM d, yyyy · h:mm a")}
              </span>
            </div>
          </div>
        </div>

        {/* Status Controls */}
        <MobileCard variant="elevated" className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Event Status</h3>
          <div className="flex gap-2 flex-wrap">
            {event.status !== "live" && event.status !== "wrapped" && (
              <MobileButton variant="primary" size="sm" onClick={() => updateStatus("live")}>
                <Play className="w-4 h-4" /> Go Live
              </MobileButton>
            )}
            {event.status === "live" && (
              <MobileButton variant="outline" size="sm" onClick={() => updateStatus("wrapped")}>
                <Square className="w-4 h-4" /> End Event
              </MobileButton>
            )}
            {event.status === "wrapped" && (
              <MobileButton variant="outline" size="sm" onClick={() => updateStatus("live")}>
                <Play className="w-4 h-4" /> Re-open
              </MobileButton>
            )}
          </div>
        </MobileCard>

        {/* Encounter Verification */}
        <EncounterVerificationToggle
          eventId={event.id}
          initialEnabled={false}
        />

        <div className="grid grid-cols-3 gap-3">
          <MobileCard variant="glass" className="text-center py-3">
            <p className="text-2xl font-bold text-foreground">{guests.length}</p>
            <p className="text-xs text-muted-foreground">Invited</p>
          </MobileCard>
          <MobileCard variant="glass" className="text-center py-3">
            <p className="text-2xl font-bold text-primary">{sentCount}</p>
            <p className="text-xs text-muted-foreground">Sent</p>
          </MobileCard>
          <MobileCard variant="glass" className="text-center py-3">
            <p className="text-2xl font-bold text-success">{checkedInCount}</p>
            <p className="text-xs text-muted-foreground">Checked In</p>
          </MobileCard>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="guests" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="guests" className="flex-1">
              <Users className="w-4 h-4 mr-1" /> Guests
            </TabsTrigger>
            <TabsTrigger value="share" className="flex-1">
              <Link2 className="w-4 h-4 mr-1" /> Share
            </TabsTrigger>
            <TabsTrigger value="consent" className="flex-1">
              <ShieldCheck className="w-4 h-4 mr-1" /> Consent
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex-1">
              <Activity className="w-4 h-4 mr-1" /> Insights
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex-1">
              <BarChart3 className="w-4 h-4 mr-1" /> Stats
            </TabsTrigger>
          </TabsList>

          {/* Guests Tab */}
          <TabsContent value="guests" className="space-y-3 mt-4">
            <div className="flex gap-2">
              <MobileButton variant="outline" size="sm" onClick={() => setShowAddForm(true)}>
                <UserPlus className="w-4 h-4" /> Add
              </MobileButton>
              <MobileButton variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                <FileSpreadsheet className="w-4 h-4" /> Import CSV
              </MobileButton>
              <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleCsvUpload} />
            </div>

            {showAddForm && (
              <MobileCard variant="elevated" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Add Guest</h3>
                  <button onClick={() => setShowAddForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <MobileInput placeholder="First name" value={manualFirst} onChange={(e) => setManualFirst(e.target.value)} />
                  <MobileInput placeholder="Last name" value={manualLast} onChange={(e) => setManualLast(e.target.value)} />
                </div>
                <MobileInput placeholder="Email" value={manualEmail} onChange={(e) => setManualEmail(e.target.value)} />
                <MobileInput placeholder="Phone" value={manualPhone} onChange={(e) => setManualPhone(e.target.value)} />
                <MobileButton variant="primary" size="sm" className="w-full" onClick={handleAddGuest}>
                  <Plus className="w-4 h-4" /> Add
                </MobileButton>
              </MobileCard>
            )}

            {guests.length === 0 ? (
              <MobileCard variant="glass" className="text-center py-8">
                <Users className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No guests yet. Add some!</p>
              </MobileCard>
            ) : (
              <div className="space-y-2 max-h-[50vh] overflow-y-auto scroll-container">
                {guests.map((g) => (
                  <div key={g.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {inviteStatusIcon(g.invite_status)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {g.first_name || g.last_name ? `${g.first_name || ""} ${g.last_name || ""}`.trim() : g.email || g.phone}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{g.email || g.phone}</p>
                      </div>
                    </div>
                    <button onClick={() => handleRemoveGuest(g.id)} className="text-muted-foreground hover:text-destructive p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Share Tab */}
          <TabsContent value="share" className="space-y-4 mt-4">
            <MobileCard variant="elevated" className="space-y-3">
              <div className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-sm">Event Link</h3>
              </div>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={`${window.location.origin}/join/${event.event_code || event.id}`}
                  className="flex-1 h-10 px-3 bg-muted/50 border border-border rounded-lg text-sm truncate"
                />
                <MobileButton variant="primary" size="sm" onClick={handleCopyLink}>
                  <Copy className="w-4 h-4" />
                </MobileButton>
              </div>
            </MobileCard>

            <MobileCard variant="elevated" className="text-center py-6 space-y-3">
              <QrCode className="w-20 h-20 text-primary mx-auto" />
              <p className="text-sm font-medium">Event Code: <span className="font-mono text-primary">{event.event_code}</span></p>
              <p className="text-xs text-muted-foreground">Share this code with your guests</p>
            </MobileCard>

            {event.status === "live" && (
              <MobileCard variant="elevated" className="space-y-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-sm">Broadcast Message</h3>
                </div>
                {showBroadcast ? (
                  <div className="space-y-2">
                    <Textarea
                      value={broadcastMsg}
                      onChange={(e) => setBroadcastMsg(e.target.value.slice(0, 200))}
                      placeholder="e.g., Dinner is served in the main hall!"
                      maxLength={200}
                      className="resize-none h-16 rounded-xl"
                    />
                    <div className="flex gap-2">
                      <MobileButton variant="ghost" size="sm" className="flex-1" onClick={() => setShowBroadcast(false)}>Cancel</MobileButton>
                      <MobileButton variant="primary" size="sm" className="flex-1" onClick={() => {
                        toast.success("Broadcast sent to all attendees!");
                        setShowBroadcast(false);
                        setBroadcastMsg("");
                      }}>
                        <Send className="w-4 h-4" /> Send
                      </MobileButton>
                    </div>
                  </div>
                ) : (
                  <MobileButton variant="outline" size="sm" className="w-full" onClick={() => setShowBroadcast(true)}>
                    <Send className="w-4 h-4" /> Send Broadcast
                  </MobileButton>
                )}
              </MobileCard>
            )}
          </TabsContent>

          {/* Consent Audit Tab */}
          <TabsContent value="consent" className="space-y-4 mt-4">
            <ConsentAuditPanel eventId={eventId!} />
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-4 mt-4">
            <InsightsPanel eventId={eventId!} />
          </TabsContent>

          {/* Stats Tab */}
          <TabsContent value="stats" className="space-y-4 mt-4">
            {event.status === "wrapped" ? (
              <div className="space-y-4">
                <MobileCard variant="elevated" className="text-center py-6 space-y-3">
                  <span className="text-4xl">🎊</span>
                  <h3 className="text-lg font-semibold">What a night!</h3>
                  <p className="text-sm text-muted-foreground">Here's how your event performed</p>
                </MobileCard>
                <div className="grid grid-cols-2 gap-3">
                  <MobileCard variant="glass" className="text-center py-4">
                    <p className="text-3xl font-bold text-foreground">{guests.length}</p>
                    <p className="text-xs text-muted-foreground">Total Guests</p>
                  </MobileCard>
                  <MobileCard variant="glass" className="text-center py-4">
                    <p className="text-3xl font-bold text-success">{checkedInCount}</p>
                    <p className="text-xs text-muted-foreground">Checked In</p>
                  </MobileCard>
                  <MobileCard variant="glass" className="text-center py-4">
                    <p className="text-3xl font-bold text-primary">{analytics?.connections_made || 0}</p>
                    <p className="text-xs text-muted-foreground">Connections</p>
                  </MobileCard>
                  <MobileCard variant="glass" className="text-center py-4">
                    <p className="text-3xl font-bold text-warning">
                      {guests.length > 0 ? Math.round((checkedInCount / guests.length) * 100) : 0}%
                    </p>
                    <p className="text-xs text-muted-foreground">Attendance</p>
                  </MobileCard>
                </div>
                <MobileButton variant="primary" size="lg" className="w-full" onClick={() => navigate("/host/create")}>
                  <Sparkles className="w-5 h-5" /> Host Another Event
                </MobileButton>
              </div>
            ) : (
              <MobileCard variant="glass" className="text-center py-10">
                <BarChart3 className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  Stats will be available after your event wraps
                </p>
              </MobileCard>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MobileLayout>
  );
}
