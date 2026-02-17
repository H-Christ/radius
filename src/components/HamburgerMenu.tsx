import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Bell, Palette, HelpCircle, LogOut, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserFriendlyError } from "@/lib/errorHandler";

export function HamburgerMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const handleSignOut = async () => {
    setOpen(false);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Signed out successfully");
      navigate("/auth");
    } catch (err) {
      toast.error(getUserFriendlyError(err));
    }
  };

  const menuItems = [
    { icon: User, label: "Edit Profile", path: "/settings?panel=profile" },
    { icon: Bell, label: "Notifications", path: "/settings?panel=notifications" },
    { icon: Palette, label: "Appearance", path: "/settings?panel=appearance" },
    { icon: Shield, label: "Privacy", path: "/privacy" },
    { icon: HelpCircle, label: "Help & FAQ", path: "/settings?panel=help" },
  ];

  return (
    <div ref={menuRef} className="fixed top-4 left-4 z-50">
      {/* Hamburger button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="group relative w-10 h-10 flex items-center justify-center rounded-xl bg-white/80 backdrop-blur-md border border-border/50 shadow-sm transition-all hover:bg-white/95 active:scale-95"
        aria-label={open ? "Close menu" : "Open menu"}
      >
        <div className="flex flex-col items-center justify-center gap-[5px] w-5 transition-all">
          <span
            className={`block h-[2px] w-5 bg-foreground rounded-full transition-all duration-300 origin-center ${
              open ? "rotate-45 translate-y-[7px]" : "group-hover:w-4"
            }`}
          />
          <span
            className={`block h-[2px] w-5 bg-foreground rounded-full transition-all duration-300 ${
              open ? "opacity-0 scale-0" : "group-hover:w-5"
            }`}
          />
          <span
            className={`block h-[2px] w-5 bg-foreground rounded-full transition-all duration-300 origin-center ${
              open ? "-rotate-45 -translate-y-[7px]" : "group-hover:w-3"
            }`}
          />
        </div>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 400 }}
            className="absolute top-12 left-0 w-56 rounded-xl bg-white/95 backdrop-blur-lg border border-border/50 shadow-elevated overflow-hidden"
          >
            <div className="py-1.5">
              {menuItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted/60 transition-colors"
                >
                  <item.icon className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              ))}
              <div className="my-1 border-t border-border" />
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/5 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium">Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
