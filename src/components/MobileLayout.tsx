import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { SkyBackground } from "./SkyBackground";
import { HamburgerMenu } from "./HamburgerMenu";
import { DemoModeToggle } from "./DemoModeToggle";

interface MobileLayoutProps {
  children: ReactNode;
  showNav?: boolean;
  showMenu?: boolean;
  showDemoToggle?: boolean;
  className?: string;
}

export function MobileLayout({ children, showNav = true, showMenu = true, showDemoToggle = true, className = "" }: MobileLayoutProps) {
  return (
    <div className="min-h-screen relative">
      <SkyBackground />
      {showMenu && <HamburgerMenu />}
      {showDemoToggle && <DemoModeToggle />}
      <main className={`relative z-10 safe-top ${showNav ? 'safe-bottom' : ''} ${className}`}>
        {children}
      </main>
      {showNav && <div className="relative z-10"><BottomNav /></div>}
    </div>
  );
}
