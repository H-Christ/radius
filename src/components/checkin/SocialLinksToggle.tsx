import { Info } from "lucide-react";
import { MobileToggle } from "@/components/ui/MobileToggle";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SocialLinksToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function SocialLinksToggle({ checked, onChange }: SocialLinksToggleProps) {
  return (
    <div className="flex items-start gap-2">
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="mt-3 p-1 rounded-full hover:bg-muted/50 transition-colors flex-shrink-0"
              aria-label="Social links information"
            >
              <Info className="w-4 h-4 text-muted-foreground" />
            </button>
          </TooltipTrigger>
          <TooltipContent 
            side="bottom" 
            align="start" 
            className="max-w-[280px] p-3 space-y-2"
          >
            <p className="font-medium text-sm">Social Platform Integration</p>
            <div className="space-y-2 text-xs text-muted-foreground">
              <div>
                <span className="font-medium text-foreground">Meta Platforms</span>
                <p className="mt-0.5">
                  Facebook, Instagram, and WhatsApp profiles appear as clickable links for easy connection.
                </p>
              </div>
              <div>
                <span className="font-medium text-foreground">LinkedIn</span>
                <p className="mt-0.5">
                  Auto-populates your <strong>Company</strong> and <strong>City/Location</strong> fields. Provides a direct link to your LinkedIn profile for professional networking.
                </p>
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      
      <div className="flex-1">
        <MobileToggle
          checked={checked}
          onChange={onChange}
          label="Show Social Links"
          description="Display your connected social profiles"
        />
      </div>
    </div>
  );
}
