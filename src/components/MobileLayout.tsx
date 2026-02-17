import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { SkyBackground } from "./SkyBackground";

interface MobileLayoutProps {
  children: ReactNode;
  showNav?: boolean;
  className?: string;
}

export function MobileLayout({ children, showNav = true, className = "" }: MobileLayoutProps) {
  return (
    <div className="min-h-screen relative">
      <SkyBackground />
      <main className={`relative z-10 safe-top ${showNav ? 'safe-bottom' : ''} ${className}`}>
        {children}
      </main>
      {showNav && <div className="relative z-10"><BottomNav /></div>}
    </div>
  );
}
