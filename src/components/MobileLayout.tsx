import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { SkyBackground } from "./SkyBackground";
import { HamburgerMenu } from "./HamburgerMenu";

interface MobileLayoutProps {
  children: ReactNode;
  showNav?: boolean;
  showMenu?: boolean;
  className?: string;
}

export function MobileLayout({ children, showNav = true, showMenu = true, className = "" }: MobileLayoutProps) {
  return (
    <div className="min-h-screen relative">
      <SkyBackground />
      {showMenu && <HamburgerMenu />}
      <main className={`relative z-10 safe-top ${showNav ? 'safe-bottom' : ''} ${className}`}>
        {children}
      </main>
      {showNav && <div className="relative z-10"><BottomNav /></div>}
    </div>
  );
}
