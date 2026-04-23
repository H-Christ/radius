import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Restrict CORS to known origins only (mirror of enrich-profile).
const ALLOWED_ORIGINS = [
  "https://id-preview--325412b1-bf2f-4b89-b2b8-9a24b50b3c9f.lovable.app",
  "https://radius-people-sense.lovable.app",
  "http://localhost:5173",
  "http://localhost:8080",
  "http://localhost:3000",
];

const getCorsHeaders = (origin: string | null) => {
  const isAllowed = origin && ALLOWED_ORIGINS.includes(origin);
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  };
};

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req.headers.get("origin"));
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing auth" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // User client to get the authenticated user
    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Service client for privileged operations
    const serviceClient = createClient(supabaseUrl, supabaseServiceKey);

    // Find all active participations for this user
    const { data: participations, error: partError } = await serviceClient
      .from("event_participants")
      .select("id, event_id")
      .eq("user_id", user.id)
      .not("consent_granted_at", "is", null)
      .is("consent_revoked_at", null);

    if (partError) throw partError;

    if (!participations || participations.length === 0) {
      return new Response(
        JSON.stringify({ success: true, revoked: 0, message: "No active consents found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let revokedCount = 0;

    for (const participation of participations) {
      // 1. Set consent_revoked_at on the participant record
      const { error: updateError } = await serviceClient
        .from("event_participants")
        .update({ consent_revoked_at: new Date().toISOString() })
        .eq("id", participation.id);

      if (updateError) {
        console.error("Failed to revoke participation:", updateError);
        continue;
      }

      // 2. Record REVOKED entry in the consent ledger
      const { error: ledgerError } = await serviceClient
        .from("consent_ledger")
        .insert({
          participant_id: participation.id,
          user_id: user.id,
          action: "revoked",
          consent_type: "PROXIMITY_TRACKING",
          status: "REVOKED",
          scopes: ["proximity", "profile_sharing", "discovery"],
          policy_version: "1.0",
          event_context: {
            event_id: participation.event_id,
            revoked_via: "settings",
            revoked_at: new Date().toISOString(),
          },
        });

      if (ledgerError) {
        console.error("Failed to record consent revocation:", ledgerError);
        continue;
      }

      // 3. Enable ghost mode to immediately hide from discovery
      const { error: ghostError } = await serviceClient
        .from("visibility_settings")
        .upsert(
          {
            participant_id: participation.id,
            ghost_mode: true,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "participant_id" }
        );

      if (ghostError) {
        console.error("Failed to enable ghost mode:", ghostError);
      }

      revokedCount++;
    }

    return new Response(
      JSON.stringify({
        success: true,
        revoked: revokedCount,
        message: `Consent revoked for ${revokedCount} event(s). You are now hidden from discovery.`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Revoke consent error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
