import { useState, useEffect, useRef } from "react";
import { Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const ROTATING_SUGGESTIONS = [
  "Networking with founders",
  "Find a Technical CTO",
  "Making friends",
  "Looking for collaborators",
  "Learning & mentorship",
  "Business partnerships",
  "Just vibing ✌️",
];

interface IntentInlineInputProps {
  initialValue?: string;
  eventId?: string;
  className?: string;
}

export function IntentInlineInput({ initialValue = "", eventId, className }: IntentInlineInputProps) {
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Rotate placeholder suggestions
  useEffect(() => {
    if (value) return; // Don't rotate when user has typed
    const interval = setInterval(() => {
      setFadingOut(true);
      setTimeout(() => {
        setPlaceholderIndex((i) => (i + 1) % ROTATING_SUGGESTIONS.length);
        setFadingOut(false);
      }, 300);
    }, 3000);
    return () => clearInterval(interval);
  }, [value]);

  const saveIntent = async (intent: string) => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const sanitized = intent.trim().slice(0, 120);

      if (eventId) {
        // Save per-event intent to event_participants
        const { error } = await supabase
          .from("event_participants")
          .update({ intent: sanitized || null, updated_at: new Date().toISOString() })
          .eq("event_id", eventId)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        // Save global intent to profiles
        const { error } = await supabase
          .from("profiles")
          .update({ intent: sanitized || null, updated_at: new Date().toISOString() })
          .eq("id", user.id);
        if (error) throw error;
      }
    } catch {
      toast.error("Couldn't save intent");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.slice(0, 120);
    setValue(sanitized);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => saveIntent(sanitized), 800);
  };

  return (
    <div className={cn("relative group", className)}>
      <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary transition-transform group-focus-within:scale-110" />
      <input
        type="text"
        value={value}
        onChange={handleChange}
        maxLength={120}
        className={cn(
          "w-full h-10 pl-9 pr-4 bg-muted/30 border border-border/50 rounded-xl",
          "text-sm text-foreground",
          "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50",
          "transition-all duration-200",
          saving && "opacity-70"
        )}
        placeholder=""
      />
      {/* Rotating placeholder overlay */}
      {!value && (
        <span
          className={cn(
            "absolute left-9 top-1/2 -translate-y-1/2 text-sm text-muted-foreground/70 pointer-events-none select-none",
            "transition-opacity duration-300",
            fadingOut ? "opacity-0" : "opacity-100"
          )}
        >
          {ROTATING_SUGGESTIONS[placeholderIndex]}
        </span>
      )}
    </div>
  );
}
