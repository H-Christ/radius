import { Link, useLocation } from "react-router-dom";
import { Home, QrCode, Users, Shield, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  matchPattern?: RegExp;
}

const navItems: NavItem[] = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/events", icon: QrCode, label: "Events" },
  { path: "/nearby", icon: Users, label: "Nearby", matchPattern: /\/event\/.*\/nearby/ },
  { path: "/privacy", icon: Shield, label: "Privacy" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export function BottomNav() {
  const location = useLocation();
  
  const isActive = (item: NavItem) => {
    if (item.matchPattern) {
      return item.matchPattern.test(location.pathname);
    }
    return location.pathname === item.path;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 nav-blur bg-background/90 border-t border-border/50">
      <div className="flex items-center justify-around px-2 pb-safe-bottom pt-2 max-w-lg mx-auto">
        {navItems.map((item) => {
          const active = isActive(item);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center touch-target gap-1 px-3 py-2 rounded-xl transition-all duration-200",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground active:scale-95"
              )}
            >
              <div className={cn(
                "relative p-2 rounded-xl transition-all duration-200",
                active && "bg-primary/15"
              )}>
                <item.icon className={cn(
                  "w-5 h-5 transition-all",
                  active && "scale-110"
                )} />
                {active && (
                  <div className="absolute inset-0 bg-primary/10 rounded-xl blur-lg" />
                )}
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-all",
                active && "text-primary"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
