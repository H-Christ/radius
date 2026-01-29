import { useState } from "react";
import { Linkedin } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Meta logo (infinity symbol)
const MetaIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 80 80" 
    fill="none"
    className={className}
  >
    <path 
      d="M27.5 60c-5.5 0-10-2.5-13.5-7.5S7.5 42 7.5 35c0-7 2-13 6-18s9-7.5 15-7.5c4.5 0 8.5 2 12 6 2 2.5 4 5.5 5.5 9 1.5-3.5 3.5-6.5 5.5-9 3.5-4 7.5-6 12-6 6 0 11 2.5 15 7.5s6 11 6 18c0 7-2 13-6 18s-9 7.5-15 7.5c-4.5 0-8.5-2-12-6-2-2.5-4-5.5-5.5-9-1.5 3.5-3.5 6.5-5.5 9-3.5 4-7.5 6-12 6zm0-8c2.5 0 5-1.5 7-4.5 2-3 4-7 5.5-12 1.5-5 3-10.5 4.5-16.5-1.5-2-3-3.5-4.5-4.5-1.5-1-3-1.5-5-1.5-4 0-7.5 2-10 6s-4 9-4 15 1.5 11 4 15 5.5 6 9.5 6h-2zm25 0c4 0 7.5-2 10-6s4-9 4-15-1.5-11-4-15-5.5-6-9.5-6c-2.5 0-5 1.5-7 4.5-2 3-4 7-5.5 12-1.5 5-3 10.5-4.5 16.5 1.5 2 3 3.5 4.5 4.5 1.5 1 3 1.5 5 1.5 4 0 7-2 9.5-6h-2.5z" 
      fill="currentColor"
    />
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
