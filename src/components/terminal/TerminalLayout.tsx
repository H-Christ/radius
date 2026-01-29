import { ReactNode } from "react";
import { motion } from "framer-motion";

interface TerminalLayoutProps {
  children: ReactNode;
  title?: string;
  showHeader?: boolean;
}

export function TerminalLayout({
  children,
  title = "PROXIMITY_SCANNER v2.6",
  showHeader = true,
}: TerminalLayoutProps) {
  return (
    <div className="min-h-screen terminal-container">
      {/* CRT effects applied via CSS pseudo-elements */}
      
      {showHeader && (
        <header className="border-b border-[hsl(120_60%_20%)] px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-[hsl(0_100%_50%)]" />
                <span className="w-2 h-2 rounded-full bg-[hsl(38_100%_50%)]" />
                <span className="w-2 h-2 rounded-full bg-[hsl(120_100%_50%)]" />
              </div>
              <span className="terminal-text text-sm font-mono">{title}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono terminal-text-dim">
              <span className="w-1.5 h-1.5 rounded-full bg-[hsl(120_100%_50%)] animate-pulse" />
              ONLINE
            </div>
          </div>
        </header>
      )}

      <main className="relative z-10 pb-20">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Terminal footer */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-[hsl(120_60%_20%)] bg-[hsl(0_0%_2%)] px-4 py-2 z-50">
        <div className="max-w-lg mx-auto flex items-center justify-between text-xs font-mono">
          <span className="terminal-text-dim">
            SYS_STATUS: <span className="terminal-text">NOMINAL</span>
          </span>
          <span className="terminal-text-dim">
            MEM: <span className="terminal-text">64K</span> FREE
          </span>
          <span className="terminal-text-dim">
            {new Date().toLocaleTimeString("en-US", { hour12: false })}
          </span>
        </div>
      </footer>
    </div>
  );
}
