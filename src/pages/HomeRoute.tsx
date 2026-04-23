import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import Index from "./Index";
import SplashLanding from "./SplashLanding";

// Route handler for "/". Shows SplashLanding if the user isn't authenticated,
// Index (the current landing/dashboard) if they are. The URL doesn't change
// based on auth state so inbound links to "/" keep working in both cases.
export default function HomeRoute() {
  // `undefined` = still loading the initial session check, `null` = signed out,
  // Session object = signed in. Rendering nothing during the initial check
  // avoids a flash of the splash page for already-authenticated users.
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    // Rejection must transition state to null (not leave it undefined) or the page
    // stays blank forever on network glitches / session fetch failures.
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        setSession(data.session);
      } catch (err) {
        console.error("[HomeRoute] getSession failed, falling back to splash:", err);
        setSession(null);
      }
    })();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession),
    );
    return () => subscription.unsubscribe();
  }, []);

  if (session === undefined) return null;
  return session ? <Index /> : <SplashLanding />;
}
