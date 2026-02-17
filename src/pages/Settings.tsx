import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileButton } from "@/components/ui/MobileButton";
import { User, Bell, Palette, HelpCircle, LogOut, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const navigate = useNavigate();

  const settingsGroups = [
    {
      title: "Account",
      items: [
        { icon: User, label: "Edit Profile", description: "Update your name, photo, and bio" },
        { icon: Bell, label: "Notifications", description: "Manage push and in-app alerts" },
      ]
    },
    {
      title: "Preferences",
      items: [
        { icon: Palette, label: "Appearance", description: "Theme and display options" },
      ]
    },
    {
      title: "Support",
      items: [
        { icon: HelpCircle, label: "Help & FAQ", description: "Get answers to common questions" },
      ]
    }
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
              <h2 className="text-sm font-medium text-foreground/70 uppercase tracking-wide px-1 drop-shadow-sm">
                {group.title}
              </h2>
              <MobileCard className="divide-y divide-border">
                {group.items.map((item) => (
                  <button
                    key={item.label}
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

        <MobileCard className="p-4">
          <MobileButton
            variant="ghost"
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </MobileButton>
        </MobileCard>
      </div>
    </MobileLayout>
  );
}
