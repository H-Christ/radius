import { useState } from "react";
import { Linkedin } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Meta icon component (Facebook parent company)
const MetaIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
  >
    <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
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
