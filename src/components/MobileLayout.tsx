import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface MobileLayoutProps {
  children: ReactNode;
  showNav?: boolean;
  className?: string;
}

export function MobileLayout({ children, showNav = true, className = "" }: MobileLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <main className={`safe-top ${showNav ? 'safe-bottom' : ''} ${className}`}>
        {children}
      </main>
      {showNav && <BottomNav />}
    </div>
  );
}
