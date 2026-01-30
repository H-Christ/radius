import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { Shield, Eye, EyeOff, Clock, Trash2 } from "lucide-react";

export default function Privacy() {
  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-6 max-w-lg mx-auto">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">Privacy</h1>
          <p className="text-muted-foreground">
            Control how your information is shared at events
          </p>
        </div>

        <div className="space-y-4">
          <MobileCard className="p-4">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">Event-Scoped Data</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Your profile is only visible within events you've checked into. Data is never shared across events.
                </p>
              </div>
            </div>
          </MobileCard>

          <MobileCard className="p-4">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Eye className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">Visibility Controls</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose what information others can see about you—name, photo, bio, and interests.
                </p>
              </div>
            </div>
          </MobileCard>

          <MobileCard className="p-4">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <EyeOff className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">Ghost Mode</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Go invisible at any time. When enabled, you won't appear in anyone's nearby list.
                </p>
              </div>
            </div>
          </MobileCard>

          <MobileCard className="p-4">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">Ephemeral by Design</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  All event data is automatically deleted after the event ends. Your privacy is our priority.
                </p>
              </div>
            </div>
          </MobileCard>

          <MobileCard className="p-4">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-destructive/10">
                <Trash2 className="w-5 h-5 text-destructive" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">Delete Your Data</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Request complete deletion of your account and all associated data at any time.
                </p>
              </div>
            </div>
          </MobileCard>
        </div>
      </div>
    </MobileLayout>
  );
}
