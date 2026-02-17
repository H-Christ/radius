import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useSavedContacts(eventId?: string) {
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!eventId) return;
    fetchSavedContacts();
  }, [eventId]);

  const fetchSavedContacts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !eventId) return;

    const { data } = await supabase
      .from("saved_contacts")
      .select("saved_user_id")
      .eq("user_id", user.id)
      .eq("event_id", eventId);

    if (data) {
      setSavedIds(new Set(data.map((d: any) => d.saved_user_id)));
    }
  };

  const saveContact = useCallback(async (participant: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !eventId) {
      toast.error("Please sign in to save contacts");
      return;
    }

    const targetUserId = participant.user_id;
    const profile = participant.profiles;

    setLoading((prev) => new Set(prev).add(targetUserId));

    try {
      if (savedIds.has(targetUserId)) {
        // Unsave
        const { error } = await supabase
          .from("saved_contacts")
          .delete()
          .eq("user_id", user.id)
          .eq("saved_user_id", targetUserId)
          .eq("event_id", eventId);

        if (error) throw error;
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(targetUserId);
          return next;
        });
        toast.success("Contact removed");
      } else {
        // Save
        const { error } = await supabase
          .from("saved_contacts")
          .insert({
            user_id: user.id,
            saved_user_id: targetUserId,
            event_id: eventId,
            display_name: profile?.display_name || "Unknown",
            short_bio: profile?.short_bio || null,
            interests: profile?.interests || [],
            intent: profile?.intent || null,
          });

        if (error) throw error;
        setSavedIds((prev) => new Set(prev).add(targetUserId));
        toast.success("Contact saved!");
      }
    } catch (err) {
      console.error("Error saving contact:", err);
      toast.error("Failed to save contact");
    } finally {
      setLoading((prev) => {
        const next = new Set(prev);
        next.delete(targetUserId);
        return next;
      });
    }
  }, [eventId, savedIds]);

  const isSaved = useCallback((userId: string) => savedIds.has(userId), [savedIds]);
  const isSaving = useCallback((userId: string) => loading.has(userId), [loading]);

  return { saveContact, isSaved, isSaving };
}
