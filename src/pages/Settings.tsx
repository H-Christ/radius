import { useState, useEffect } from "react";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileButton } from "@/components/ui/MobileButton";
import { MobileInput } from "@/components/ui/MobileInput";
import {
  User, Bell, Palette, HelpCircle, LogOut, ChevronRight, ArrowLeft,
  Sun, Moon, Save, Camera, ShieldOff, AlertTriangle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getUserFriendlyError } from "@/lib/errorHandler";

type Panel = null | "profile" | "notifications" | "appearance" | "help";

export default function Settings() {
  const navigate = useNavigate();
  // Support deep-linking via ?panel=profile etc (from hamburger menu)
  const initialPanel = (() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("panel");
    if (p === "profile" || p === "notifications" || p === "appearance" || p === "help") return p;
    return null;
  })();
  const [panel, setPanel] = useState<Panel>(initialPanel);
  const [signingOut, setSigningOut] = useState(false);
  const [revoking, setRevoking] = useState(false);

  const handleRevokeConsent = async () => {
    setRevoking(true);
    try {
      const { data, error } = await supabase.functions.invoke("revoke-consent");
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(data?.message || "Consent revoked. You are now hidden from discovery.");
    } catch (err) {
      toast.error(getUserFriendlyError(err));
    } finally {
      setRevoking(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Signed out successfully");
      navigate("/auth");
    } catch (err) {
      toast.error(getUserFriendlyError(err));
    } finally {
      setSigningOut(false);
    }
  };

  if (panel) {
    return (
      <MobileLayout>
        <div className="px-5 py-6 max-w-lg mx-auto">
          <button
            onClick={() => setPanel(null)}
            className="flex items-center gap-2 text-foreground/70 mb-6 active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Settings</span>
          </button>
          {panel === "profile" && <EditProfilePanel />}
          {panel === "notifications" && <NotificationsPanel />}
          {panel === "appearance" && <AppearancePanel />}
          {panel === "help" && <HelpPanel />}
        </div>
      </MobileLayout>
    );
  }

  const settingsGroups = [
    {
      title: "Account",
      items: [
        { icon: User, label: "Edit Profile", description: "Update your name, photo, and bio", key: "profile" as Panel },
        { icon: Bell, label: "Notifications", description: "Manage push and in-app alerts", key: "notifications" as Panel },
      ],
    },
    {
      title: "Preferences",
      items: [
        { icon: Palette, label: "Appearance", description: "Theme and display options", key: "appearance" as Panel },
      ],
    },
    {
      title: "Support",
      items: [
        { icon: HelpCircle, label: "Help & FAQ", description: "Get answers to common questions", key: "help" as Panel },
      ],
    },
  ];

  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-6 max-w-lg mx-auto">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
          <p className="text-foreground/70 drop-shadow-sm">
            Manage your account and preferences
          </p>
        </div>

        <div className="space-y-6">
          {settingsGroups.map((group) => (
            <div key={group.title} className="space-y-3">
              <h2 className="text-sm font-medium text-foreground/70 uppercase tracking-wider px-1 drop-shadow-sm">
                {group.title}
              </h2>
              <MobileCard className="divide-y divide-border">
                {group.items.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setPanel(item.key)}
                    className="w-full flex items-center gap-4 p-4 text-left hover:bg-muted/50 transition-colors first:rounded-t-xl last:rounded-b-xl"
                  >
                    <div className="p-2 rounded-lg bg-primary/10">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground">{item.label}</h3>
                      <p className="text-sm text-muted-foreground truncate">{item.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  </button>
                ))}
              </MobileCard>
            </div>
          ))}
        </div>

        {/* Revoke Consent */}
        <MobileCard className="p-4 space-y-3 border-destructive/20">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-destructive/10 flex-shrink-0">
              <ShieldOff className="w-5 h-5 text-destructive" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-foreground">Revoke Consent</h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Withdraw consent for all active events. You'll be immediately hidden from discovery and all proximity tracking will stop.
              </p>
            </div>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <MobileButton
                variant="ghost"
                className="w-full justify-center text-destructive hover:text-destructive hover:bg-destructive/10 border border-destructive/20"
                loading={revoking}
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Revoke All Consent
              </MobileButton>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Revoke All Consent?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will immediately remove you from discovery in all active events. Other attendees will no longer be able to see your profile. A revocation record will be added to the consent ledger. You can re-enable by checking in to an event again.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleRevokeConsent}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Yes, Revoke Consent
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </MobileCard>

        <MobileCard className="p-4">
          <MobileButton
            variant="ghost"
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleSignOut}
            loading={signingOut}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </MobileButton>
        </MobileCard>
      </div>
    </MobileLayout>
  );
}

/* ─── Edit Profile Panel ─── */
function EditProfilePanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [interests, setInterests] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("display_name, short_bio, interests, photo_url")
        .eq("id", user.id)
        .single();
      if (data) {
        setDisplayName(data.display_name || "");
        setShortBio(data.short_bio || "");
        setInterests((data.interests || []).join(", "));
        setPhotoUrl(data.photo_url || "");
      }
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        display_name: displayName,
        short_bio: shortBio || null,
        interests: interests.split(",").map((s) => s.trim()).filter(Boolean),
        updated_at: new Date().toISOString(),
      }, { onConflict: "id" });
      if (error) throw error;
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(getUserFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <MobileCard className="p-6 space-y-4">
        <div className="h-5 bg-muted animate-pulse rounded w-1/3" />
        <div className="h-12 bg-muted animate-pulse rounded" />
        <div className="h-12 bg-muted animate-pulse rounded" />
      </MobileCard>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-foreground">Edit Profile</h2>

      {/* Avatar preview */}
      <div className="flex justify-center">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center overflow-hidden">
            {photoUrl ? (
              <img src={photoUrl} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8 text-primary" />
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
            <Camera className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      <MobileCard className="space-y-4">
        <MobileInput
          label="Display Name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Your name"
        />
        <MobileInput
          label="Short Bio"
          value={shortBio}
          onChange={(e) => setShortBio(e.target.value)}
          placeholder="A few words about you"
        />
        <MobileInput
          label="Interests"
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
          placeholder="Design, AI, Travel (comma-separated)"
        />
      </MobileCard>

      <MobileButton variant="primary" size="lg" className="w-full" onClick={handleSave} loading={saving}>
        <Save className="w-5 h-5 mr-2" />
        Save Changes
      </MobileButton>
    </div>
  );
}

/* ─── Notifications Panel ─── */
function NotificationsPanel() {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [nearbyAlerts, setNearbyAlerts] = useState(true);
  const [eventUpdates, setEventUpdates] = useState(true);
  const [connectionRequests, setConnectionRequests] = useState(true);

  const toggles = [
    { label: "Push Notifications", description: "Receive alerts on your device", value: pushEnabled, onChange: setPushEnabled },
    { label: "Nearby Alerts", description: "When someone with shared interests is close", value: nearbyAlerts, onChange: setNearbyAlerts },
    { label: "Event Updates", description: "Reminders and event status changes", value: eventUpdates, onChange: setEventUpdates },
    { label: "Connection Requests", description: "When someone saves your contact", value: connectionRequests, onChange: setConnectionRequests },
  ];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-foreground">Notifications</h2>
      <MobileCard className="divide-y divide-border">
        {toggles.map((t) => (
          <div key={t.label} className="flex items-center justify-between p-4">
            <div className="flex-1 min-w-0 pr-4">
              <h3 className="font-medium text-foreground">{t.label}</h3>
              <p className="text-sm text-muted-foreground">{t.description}</p>
            </div>
            <Switch checked={t.value} onCheckedChange={t.onChange} />
          </div>
        ))}
      </MobileCard>
      <p className="text-xs text-muted-foreground text-center px-4">
        Notification preferences are stored locally on this device.
      </p>
    </div>
  );
}

/* ─── Appearance Panel ─── */
function AppearancePanel() {
  const [theme, setTheme] = useState<"light" | "dark">(
    () => (localStorage.getItem("radius-theme") as "light" | "dark") || "light"
  );

  const applyTheme = (t: "light" | "dark") => {
    setTheme(t);
    localStorage.setItem("radius-theme", t);
    document.documentElement.classList.toggle("dark", t === "dark");
    toast.success(`${t === "dark" ? "Dark" : "Light"} theme applied`);
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-foreground">Appearance</h2>
      <MobileCard className="p-2">
        <div className="grid grid-cols-2 gap-2">
          {(["light", "dark"] as const).map((t) => (
            <button
              key={t}
              onClick={() => applyTheme(t)}
              className={`flex flex-col items-center gap-3 p-5 rounded-xl transition-all ${
                theme === t
                  ? "bg-primary/10 border-2 border-primary"
                  : "bg-muted/50 border-2 border-transparent hover:bg-muted"
              }`}
            >
              {t === "light" ? (
                <Sun className={`w-7 h-7 ${theme === t ? "text-primary" : "text-muted-foreground"}`} />
              ) : (
                <Moon className={`w-7 h-7 ${theme === t ? "text-primary" : "text-muted-foreground"}`} />
              )}
              <span className={`text-sm font-medium capitalize ${theme === t ? "text-primary" : "text-muted-foreground"}`}>
                {t}
              </span>
            </button>
          ))}
        </div>
      </MobileCard>
    </div>
  );
}

/* ─── Help & FAQ Panel ─── */
function HelpPanel() {
  const faqs = [
    {
      q: "How does Radius work?",
      a: "Radius uses proximity-based technology to connect you with people at the same event. Check in to an event, set your intent, and discover others nearby who share your interests.",
    },
    {
      q: "What is a Spark Score?",
      a: "The Spark Score (0-100) is a connection likelihood based on weighted factors: personality traits, interest overlap, intent alignment, and social circle affinity. The greener the indicator, the higher your potential 'spark' with that person!",
    },
    {
      q: "Is my data safe?",
      a: "Absolutely. All data is event-scoped and ephemeral. You control your visibility with granular privacy settings, including Ghost Mode. We never sell your data.",
    },
    {
      q: "What is Ghost Mode?",
      a: "Ghost Mode makes you completely invisible to other attendees. You can still browse who's nearby, but no one will see your profile on their radar.",
    },
    {
      q: "How do I connect with someone?",
      a: "When you see someone interesting in the Nearby view, tap their profile card and hit 'Save Info.' They'll be added to your Saved People library, accessible from the bottom bar. From there you can view their full profile, interests, and tap through to their social links to connect after the event.",
    },
    {
      q: "Can I use Radius without an event?",
      a: "Radius serves a dual purpose: it can be used with events to focus only on people who are at or registered for the event, and it automatically turns off when the event ends. It can also be turned on at any point in time so you can control when people can see you. Event focus: when used for events, Radius only shows people at that event or registered for it. Specific context: event sign-in can include context like which side of a wedding you’re on, or whether you’re a vendor or a buyer.",
    },
    {
      q: "How do I delete my account?",
      a: "Go to Settings → Edit Profile and contact our support team. We'll process your account deletion within 24 hours and remove all associated data.",
    },
  ];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-foreground">Help & FAQ</h2>
      <MobileCard className="p-0 overflow-hidden">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="border-b border-border last:border-0">
              <AccordionTrigger className="px-4 py-3.5 text-left text-sm font-medium text-foreground hover:no-underline">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </MobileCard>
    </div>
  );
}
