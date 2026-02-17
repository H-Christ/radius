import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { MobileInput } from "@/components/ui/MobileInput";
import { Target } from "lucide-react";

const PRESET_INTENTS = [
  "Networking",
  "Find a Technical CTO",
  "Dating",
  "Making Friends",
  "Business Partnerships",
  "Learning & Mentorship",
  "Just Vibing",
  "Looking for Collaborators",
];

interface IntentSelectorProps {
  value: string;
  onChange: (intent: string) => void;
}

export function IntentSelector({ value, onChange }: IntentSelectorProps) {
  const [customMode, setCustomMode] = useState(false);
  const isPreset = PRESET_INTENTS.includes(value);

  const handleChipClick = (preset: string) => {
    if (value === preset) {
      onChange("");
    } else {
      onChange(preset);
      setCustomMode(false);
    }
  };

  const handleCustomToggle = () => {
    setCustomMode(true);
    if (isPreset) onChange("");
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Target className="w-4 h-4 text-primary" />
        <label className="text-sm font-medium">
          What's your intent?{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
      </div>
      <p className="text-xs text-muted-foreground">
        Let people know why you're here — it sparks better conversations.
      </p>

      <div className="flex flex-wrap gap-2">
        {PRESET_INTENTS.map((preset) => (
          <Chip
            key={preset}
            variant={value === preset ? "primary" : "muted"}
            selected={value === preset}
            onClick={() => handleChipClick(preset)}
          >
            {preset}
          </Chip>
        ))}
        <Chip
          variant={customMode && !isPreset ? "primary" : "muted"}
          selected={customMode && !isPreset}
          onClick={handleCustomToggle}
        >
          ✏️ Custom
        </Chip>
      </div>

      {customMode && (
        <div className="animate-fade-up">
          <MobileInput
            placeholder="e.g., Looking for angel investors in climate tech"
            value={isPreset ? "" : value}
            onChange={(e) => {
              const sanitized = e.target.value.slice(0, 120);
              onChange(sanitized);
            }}
            maxLength={120}
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">
            {(isPreset ? 0 : value.length)}/120
          </p>
        </div>
      )}
    </div>
  );
}
