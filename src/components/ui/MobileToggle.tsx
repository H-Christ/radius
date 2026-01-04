import { cn } from "@/lib/utils";

interface MobileToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function MobileToggle({ checked, onChange, label, description, disabled }: MobileToggleProps) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      className={cn(
        "w-full flex items-center justify-between p-4 rounded-xl touch-target",
        "bg-muted/30 border border-border/50 transition-all duration-200",
        "active:scale-[0.99]",
        disabled && "opacity-50 pointer-events-none"
      )}
    >
      <div className="flex-1 text-left pr-4">
        {label && <div className="font-medium text-foreground">{label}</div>}
        {description && <div className="text-sm text-muted-foreground mt-0.5">{description}</div>}
      </div>
      <div
        className={cn(
          "w-14 h-8 rounded-full transition-all duration-200 relative",
          checked ? "bg-primary" : "bg-muted"
        )}
      >
        <div
          className={cn(
            "absolute top-1 w-6 h-6 bg-foreground rounded-full transition-all duration-200 shadow-md",
            checked ? "left-7" : "left-1"
          )}
        />
      </div>
    </button>
  );
}
