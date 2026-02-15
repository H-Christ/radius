import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileInput } from "@/components/ui/MobileInput";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, ArrowRight, Heart, Mic, PartyPopper, Sparkles,
  Upload, UserPlus, Link2, QrCode, Send, Check, FileSpreadsheet,
  Users, Plus, X, Copy
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserFriendlyError } from "@/lib/errorHandler";
import Papa from "papaparse";
import { Textarea } from "@/components/ui/textarea";

type EventType = "wedding" | "conference" | "social" | "custom";

const eventTypes: { type: EventType; icon: React.ReactNode; label: string; emoji: string }[] = [
  { type: "wedding", icon: <Heart className="w-7 h-7" />, label: "Wedding", emoji: "💒" },
  { type: "conference", icon: <Mic className="w-7 h-7" />, label: "Conference", emoji: "🎤" },
  { type: "social", icon: <PartyPopper className="w-7 h-7" />, label: "Social Event", emoji: "🎉" },
  { type: "custom", icon: <Sparkles className="w-7 h-7" />, label: "Custom", emoji: "✨" },
];

const nameSuggestions: Record<EventType, string> = {
  wedding: "'s Wedding",
  conference: " Summit 2026",
  social: "'s Gathering",
  custom: "'s Event",
};

type GuestEntry = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  tags: string[];
  source: "manual" | "csv" | "linkedin" | "instagram" | "facebook";
};

export default function EventCreate() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [user, setUser] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [createdEventId, setCreatedEventId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 1 state
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("18:00");
  const [eventDescription, setEventDescription] = useState("");

  // Step 2 state
  const [guests, setGuests] = useState<GuestEntry[]>([]);
  const [manualFirst, setManualFirst] = useState("");
  const [manualLast, setManualLast] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [showManualForm, setShowManualForm] = useState(false);
  const [csvParsing, setCsvParsing] = useState(false);

  // Step 3 state
  const [inviteMessage, setInviteMessage] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [sending, setSending] = useState(false);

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

  // Auto-suggest name when type changes
  useEffect(() => {
    if (eventType && !eventName) {
      const profile = user?.user_metadata?.display_name || user?.email?.split("@")[0] || "My";
      setEventName(profile + (nameSuggestions[eventType] || "'s Event"));
    }
  }, [eventType]);

  // Set smart default date
  useEffect(() => {
    if (!eventDate) {
      const now = new Date();
      // Default to next Saturday for weddings, next weekday for conferences
      const day = now.getDay();
      let daysToAdd = eventType === "conference"
        ? (day >= 5 ? 8 - day : 1) // next weekday
        : (6 - day + 7) % 7 || 7; // next Saturday
      const defaultDate = new Date(now);
      defaultDate.setDate(now.getDate() + daysToAdd);
      setEventDate(defaultDate.toISOString().split("T")[0]);
    }
  }, [eventType]);

  // Generate invite message when event is created
  useEffect(() => {
    if (createdEventId && !inviteMessage) {
      setInviteMessage(
        `You're invited to ${eventName}! Join me on Radius to connect with other guests. Download the app and use this link to join: {{link}}`
      );
    }
  }, [createdEventId]);

  const handleCreateEvent = async () => {
    if (!eventType || !eventName.trim() || !eventDate) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSaving(true);
    try {
      const dateTime = new Date(`${eventDate}T${eventTime || "18:00"}`);
      const { data, error } = await supabase
        .from("events")
        .insert({
          name: eventName.trim().slice(0, 60),
          date: dateTime.toISOString(),
          host_id: user.id,
          event_type: eventType,
          status: "draft" as any,
          description: eventDescription.trim().slice(0, 280) || null,
          is_active: true,
          event_code: generateEventCode(),
        })
        .select()
        .single();

      if (error) throw error;
      setCreatedEventId(data.id);
      setShareUrl(`${window.location.origin}/join/${data.event_code || data.id}`);
      toast.success("🎉 Boom! " + eventName + " is officially a thing.");
      setStep(2);
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setSaving(false);
    }
  };

  const generateEventCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    return code;
  };

  const handleAddManualGuest = () => {
    if (!manualEmail && !manualPhone) {
      toast.error("Please provide an email or phone number");
      return;
    }
    setGuests([...guests, {
      first_name: manualFirst,
      last_name: manualLast,
      email: manualEmail,
      phone: manualPhone,
      tags: [],
      source: "manual",
    }]);
    setManualFirst("");
    setManualLast("");
    setManualEmail("");
    setManualPhone("");
    setShowManualForm(false);
    toast.success("Guest added!");
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvParsing(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed: GuestEntry[] = [];
        let errors = 0;

        for (const row of results.data as any[]) {
          const firstName = row["First Name"] || row["first_name"] || row["FirstName"] || row["Given Name"] || "";
          const lastName = row["Last Name"] || row["last_name"] || row["LastName"] || row["Surname"] || row["Family Name"] || "";
          const email = row["Email"] || row["email"] || row["E-mail"] || row["Email Address"] || "";
          const phone = row["Phone"] || row["phone"] || row["Mobile"] || row["Cell"] || row["Phone Number"] || "";
          const tags = (row["Group"] || row["Tag"] || row["Category"] || row["Side"] || row["Team"] || "")
            .split(",").map((t: string) => t.trim()).filter(Boolean);

          if (!email && !phone) {
            errors++;
            continue;
          }
          parsed.push({ first_name: firstName, last_name: lastName, email, phone, tags, source: "csv" });
        }

        setGuests((prev) => [...prev, ...parsed]);
        setCsvParsing(false);
        toast.success(`Imported ${parsed.length} guests${errors > 0 ? ` (${errors} skipped — missing contact info)` : ""}`);
      },
      error: () => {
        setCsvParsing(false);
        toast.error("That spreadsheet is giving us trouble. Try our template?");
      },
    });
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSaveGuests = async () => {
    if (!createdEventId || guests.length === 0) {
      setStep(3);
      return;
    }
    setSaving(true);
    try {
      const guestRows = guests.map((g) => ({
        event_id: createdEventId,
        first_name: g.first_name || null,
        last_name: g.last_name || null,
        email: g.email || null,
        phone: g.phone || null,
        tags: g.tags,
        source: g.source as any,
        invite_status: "pending" as any,
      }));

      const { error } = await supabase.from("guests").insert(guestRows);
      if (error) throw error;

      toast.success(`${guests.length} guests saved!`);
      setStep(3);
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleSendInvites = async () => {
    setSending(true);
    try {
      // Mark all guests as "sent" for now (actual delivery is a future feature)
      if (createdEventId) {
        await supabase
          .from("guests")
          .update({ invite_status: "sent" as any, invited_at: new Date().toISOString() })
          .eq("event_id", createdEventId);
      }

      // Create analytics record
      if (createdEventId) {
        await supabase.from("event_analytics").insert({
          event_id: createdEventId,
          total_invited: guests.length,
        });
      }

      toast.success(`🚀 ${guests.length} invites, deployed. Your people are going to love this.`);
      navigate(`/host/event/${createdEventId}`);
    } catch (error) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setSending(false);
    }
  };

  const removeGuest = (index: number) => {
    setGuests(guests.filter((_, i) => i !== index));
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success("Link copied!");
  };

  return (
    <MobileLayout showNav={false}>
      <div className="min-h-screen px-5 py-6 max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : navigate("/host")}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-muted/50 active:scale-95 transition-transform touch-target"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold">
                {step === 1 ? "The Basics" : step === 2 ? "Your People" : "Send the Vibe"}
              </h1>
              <span className="text-sm text-muted-foreground">Step {step} of 3</span>
            </div>
            <Progress value={(step / 3) * 100} className="mt-2 h-1.5" />
          </div>
        </div>

        {/* Step 1: Event Basics */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-up">
            {/* Event Type Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">What kind of event?</label>
              <div className="grid grid-cols-2 gap-3">
                {eventTypes.map((t) => (
                  <button
                    key={t.type}
                    onClick={() => setEventType(t.type)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all active:scale-95 touch-target ${
                      eventType === t.type
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-primary/30"
                    }`}
                  >
                    <span className="text-3xl">{t.emoji}</span>
                    <span className="text-sm font-medium">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {eventType && (
              <>
                <MobileInput
                  label="Event Name"
                  placeholder="What's it called?"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value.slice(0, 60))}
                  maxLength={60}
                />
                <p className="text-xs text-muted-foreground -mt-4 text-right">{eventName.length}/60</p>

                <div className="grid grid-cols-2 gap-3">
                  <MobileInput
                    label="Date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                  <MobileInput
                    label="Time"
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Description (optional)</label>
                  <Textarea
                    placeholder="Tell your guests what to expect..."
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value.slice(0, 280))}
                    maxLength={280}
                    className="resize-none h-20 rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground text-right mt-1">{eventDescription.length}/280</p>
                </div>

                <MobileButton
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={handleCreateEvent}
                  loading={saving}
                >
                  Next: Add Your People
                  <ArrowRight className="w-5 h-5" />
                </MobileButton>
              </>
            )}
          </div>
        )}

        {/* Step 2: Guest Import */}
        {step === 2 && (
          <div className="space-y-5 animate-fade-up">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Who's coming?
              </h2>
              <span className="text-sm font-medium text-primary">{guests.length} guests</span>
            </div>

            {/* Import Sources */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all active:scale-95 touch-target"
              >
                <FileSpreadsheet className="w-6 h-6 text-success" />
                <span className="text-sm font-medium">Upload CSV</span>
              </button>
              <button
                onClick={() => setShowManualForm(true)}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all active:scale-95 touch-target"
              >
                <UserPlus className="w-6 h-6 text-muted-foreground" />
                <span className="text-sm font-medium">Add Manually</span>
              </button>
              {/* Social stubs */}
              <button
                disabled
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-muted/30 opacity-50 touch-target"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="#0A66C2"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                <span className="text-xs font-medium text-muted-foreground">LinkedIn <span className="block text-[10px]">Coming soon</span></span>
              </button>
              <button
                disabled
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-muted/30 opacity-50 touch-target"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="#E4405F"><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/></svg>
                <span className="text-xs font-medium text-muted-foreground">Instagram <span className="block text-[10px]">Coming soon</span></span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={handleCsvUpload}
            />

            {csvParsing && (
              <MobileCard variant="glass" className="text-center py-4">
                <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Crunching your spreadsheet...</p>
              </MobileCard>
            )}

            {/* Manual Entry Form */}
            {showManualForm && (
              <MobileCard variant="elevated" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Add Guest</h3>
                  <button onClick={() => setShowManualForm(false)} className="text-muted-foreground">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <MobileInput placeholder="First name" value={manualFirst} onChange={(e) => setManualFirst(e.target.value)} />
                  <MobileInput placeholder="Last name" value={manualLast} onChange={(e) => setManualLast(e.target.value)} />
                </div>
                <MobileInput placeholder="Email" type="email" value={manualEmail} onChange={(e) => setManualEmail(e.target.value)} />
                <MobileInput placeholder="Phone (optional)" type="tel" value={manualPhone} onChange={(e) => setManualPhone(e.target.value)} />
                <MobileButton variant="primary" size="md" className="w-full" onClick={handleAddManualGuest}>
                  <Plus className="w-4 h-4" /> Add Guest
                </MobileButton>
              </MobileCard>
            )}

            {/* Guest List Preview */}
            {guests.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Guest List</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto scroll-container">
                  {guests.map((g, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {g.first_name || g.last_name ? `${g.first_name} ${g.last_name}`.trim() : g.email || g.phone}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{g.email || g.phone}</p>
                      </div>
                      <button onClick={() => removeGuest(i)} className="text-muted-foreground hover:text-destructive p-1">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <MobileButton
              variant="primary"
              size="lg"
              className="w-full"
              onClick={handleSaveGuests}
              loading={saving}
            >
              {guests.length > 0 ? `Next: Invite ${guests.length} Guests` : "Skip — Add Guests Later"}
              <ArrowRight className="w-5 h-5" />
            </MobileButton>
          </div>
        )}

        {/* Step 3: Send Invites */}
        {step === 3 && (
          <div className="space-y-5 animate-fade-up">
            <div className="text-center space-y-2">
              <span className="text-4xl">🎉</span>
              <h2 className="text-xl font-semibold">Send the Vibe</h2>
              <p className="text-sm text-muted-foreground">Share your event with your people</p>
            </div>

            {/* Shareable Link */}
            <MobileCard variant="elevated" className="space-y-3">
              <div className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-sm">Shareable Link</h3>
              </div>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  className="flex-1 h-10 px-3 bg-muted/50 border border-border rounded-lg text-sm text-foreground truncate"
                />
                <MobileButton variant="primary" size="sm" onClick={handleCopyLink}>
                  <Copy className="w-4 h-4" />
                </MobileButton>
              </div>
            </MobileCard>

            {/* QR Code placeholder */}
            <MobileCard variant="elevated" className="text-center py-6 space-y-3">
              <QrCode className="w-16 h-16 text-primary mx-auto" />
              <p className="text-sm text-muted-foreground">QR code for your event will appear on the event dashboard</p>
            </MobileCard>

            {/* Invite Message */}
            {guests.length > 0 && (
              <div className="space-y-3">
                <label className="text-sm font-medium">Invite Message</label>
                <Textarea
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value.slice(0, 300))}
                  maxLength={300}
                  className="resize-none h-24 rounded-xl"
                  placeholder="Write a message for your guests..."
                />
                <p className="text-xs text-muted-foreground text-right">{inviteMessage.length}/300</p>

                <MobileButton
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={handleSendInvites}
                  loading={sending}
                >
                  <Send className="w-5 h-5" />
                  Send {guests.length} Invites
                </MobileButton>
              </div>
            )}

            {guests.length === 0 && (
              <MobileButton
                variant="primary"
                size="lg"
                className="w-full"
                onClick={() => navigate(`/host/event/${createdEventId}`)}
              >
                <Check className="w-5 h-5" />
                Go to Event Dashboard
              </MobileButton>
            )}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
