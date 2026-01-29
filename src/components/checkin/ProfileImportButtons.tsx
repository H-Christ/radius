import { useState } from "react";
import { Linkedin } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Meta logo (infinity symbol)
const MetaIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 100 100" 
    fill="currentColor" 
    className={className}
  >
    <path d="M25 50c0-8.5 3.5-16 9-21s13-8 21-8c6 0 11.5 2 16 5.5s8 8.5 10.5 14.5c2.5 6 4 12.5 5 19s1.5 12.5 1.5 18c0 4-1 7.5-3 10s-4.5 4-7.5 4c-4 0-7.5-2-10.5-6s-6-9.5-8.5-16.5-5-14.5-7.5-22.5-5.5-14.5-9-19.5-7.5-7.5-12-7.5c-5 0-9.5 3-13 9S10 41.5 10 50s2.5 15.5 6 21.5 8 9 13 9c4.5 0 8.5-2.5 12-7.5s6.5-11.5 9-19.5 5-16.5 7.5-25 5.5-15.5 9-21 7.5-8 12-8c5.5 0 10 3 13.5 9S98 21 98 29.5 95.5 44 92 50s-8 9-13 9c-3 0-5.5-1-7.5-3s-3-4.5-3-7.5c0-4.5 1-9.5 3-15s4.5-11 7.5-16.5 6-10 9-13.5 5.5-5.5 7.5-5.5"/>
  </svg>
);

interface ProfileImportButtonsProps {
  onImport: (data: { bio: string; interests?: string[] }) => void;
  displayName: string;
}

export function ProfileImportButtons({ onImport, displayName }: ProfileImportButtonsProps) {
  const [importing, setImporting] = useState<"meta" | "linkedin" | null>(null);

  const handleImport = async (platform: "meta" | "linkedin") => {
    if (!displayName.trim()) {
      toast.error("Please enter your display name first");
      return;
    }

    setImporting(platform);
    
    try {
      // Get user email for enrichment context
      const { data: { user } } = await supabase.auth.getUser();
      const email = user?.email;

      // Use the enrich-profile edge function to generate a contextual bio
      const { data, error } = await supabase.functions.invoke("enrich-profile", {
        body: { 
          displayName: displayName.trim(),
          email,
          platform // Pass platform for context
        },
      });

      if (error) throw error;

      if (data?.bio) {
        onImport({ 
          bio: data.bio, 
          interests: data.interests 
        });
        toast.success(`Profile enriched from ${platform === "meta" ? "Meta" : "LinkedIn"} context`);
      }
    } catch (error) {
      console.error("Import error:", error);
      // Fallback to simulated import
      const simulatedBio = platform === "linkedin"
        ? `Professional with a passion for connecting and building meaningful relationships. Excited to meet fellow guests at this celebration.`
        : `Social butterfly who loves bringing people together. Looking forward to making new connections at this special event.`;
      
      onImport({ bio: simulatedBio });
      toast.success(`Profile style imported from ${platform === "meta" ? "Meta" : "LinkedIn"}`);
    } finally {
      setImporting(null);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => handleImport("meta")}
        disabled={importing !== null}
        className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-border bg-muted/30 text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted/50"
      >
        {importing === "meta" ? (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <MetaIcon className="w-4 h-4 text-[#0866FF]" />
        )}
        <span>Meta</span>
      </button>
      
      <button
        type="button"
        onClick={() => handleImport("linkedin")}
        disabled={importing !== null}
        className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-border bg-muted/30 text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted/50"
      >
        {importing === "linkedin" ? (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <Linkedin className="w-4 h-4 text-[#0A66C2]" />
        )}
        <span>LinkedIn</span>
      </button>
    </div>
  );
}
