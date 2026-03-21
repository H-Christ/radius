import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Restrict CORS to known origins only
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
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
};

/**
 * Step 1: Search the web for publicly available information about the person.
 * Uses the Lovable AI Gateway with a grounded search prompt.
 */
async function searchPublicInfo(
  apiKey: string,
  name: string,
  emailDomain: string
): Promise<string> {
  try {
    const searchPrompt = `Search the web for publicly available professional information about a person named "${name}"${emailDomain ? ` who may be associated with the domain "${emailDomain}"` : ""}. 
Look for:
- LinkedIn profile or professional role
- Company or organization affiliations
- Public speaking, publications, or notable projects
- Professional interests or expertise areas
- Social media presence (Twitter/X, GitHub, personal website)

Return ONLY factual, publicly available information. If nothing specific is found, say "No specific public information found." Do NOT fabricate any details.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a research assistant. Only report factual, publicly available information. Never fabricate details." },
          { role: "user", content: searchPrompt },
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      console.error("Web search AI error:", response.status);
      return "";
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  } catch (err) {
    console.error("Error in web search:", err);
    return "";
  }
}

/**
 * Step 2: Generate an enriched profile using both the web search results
 * and basic identity information.
 */
async function generateEnrichedProfile(
  apiKey: string,
  name: string,
  emailDomain: string,
  webResearchContext: string
): Promise<{ bio: string; interests: string[]; professional_summary?: string }> {
  const safeName = name.replace(/"/g, "");
  const safeEmailDomain = emailDomain.replace(/"/g, "");

  const prompt = `You are creating a professional networking profile for an event app called Radius. 

Person: "${safeName}"
${safeEmailDomain ? `Email domain: "${safeEmailDomain}"` : ""}

${webResearchContext ? `Here is publicly available information found about this person:\n---\n${webResearchContext}\n---\n` : "No specific public information was found about this person."}

Based on ALL available information, generate:

1. "bio" — A warm, professional bio (2-3 sentences). If public info was found, incorporate REAL details (role, company, expertise). If not, keep it generic and approachable. Never fabricate specifics.

2. "interests" — 3-5 interests. If professional info was found, include relevant professional interests alongside personal ones. Pick from or combine: Music, Travel, Food & Wine, Photography, Art, Sports, Outdoors, Tech, Entrepreneurship, Design, Reading, Film, Fashion, Wellness, Gaming, Dance, Cooking, Sustainability, Finance, Architecture, Mentorship, Volunteering, Coffee, History, Science, Nature, Fitness, Yoga, Storytelling, Culture.

3. "professional_summary" — A one-line professional summary (e.g. "Product Designer at Figma" or "Startup Founder in FinTech"). Leave empty string if no real professional info was found.

Respond ONLY in this exact JSON format:
{"bio": "...", "interests": ["...", "..."], "professional_summary": "..."}`;

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: "You generate professional, flattering profile content grounded in real data when available. Always respond with valid JSON only." },
        { role: "user", content: prompt },
      ],
      temperature: 0.5,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("AI Gateway error:", errorText);
    throw new Error(`AI Gateway error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "";

  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (parseError) {
    console.error("Failed to parse AI response:", content);
  }

  // Fallback
  return {
    bio: `${name} is excited to connect with fellow guests at this special celebration.`,
    interests: ["Music", "Travel", "Food & Wine"],
    professional_summary: "",
  };
}

serve(async (req) => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authenticate the caller
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: authError } = await supabaseClient.auth.getClaims(token);
    if (authError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { displayName, email } = await req.json();

    // Validate displayName
    if (!displayName || typeof displayName !== "string") {
      return new Response(
        JSON.stringify({ error: "Display name is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const sanitizedName = displayName.trim();

    if (sanitizedName.length < 1 || sanitizedName.length > 100) {
      return new Response(
        JSON.stringify({ error: "Display name must be 1-100 characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!/^[\p{L}\p{N}\s\-'.]+$/u.test(sanitizedName)) {
      return new Response(
        JSON.stringify({ error: "Display name contains invalid characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate email if provided
    let sanitizedEmail = "";
    if (email && typeof email === "string" && email.length <= 254) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailRegex.test(email)) {
        sanitizedEmail = email.trim();
      }
    }

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const emailDomain = sanitizedEmail ? sanitizedEmail.split("@")[1] || "" : "";

    // Step 1: Search for publicly available information
    console.log(`Enriching profile for: ${sanitizedName}`);
    const webResearch = await searchPublicInfo(apiKey, sanitizedName, emailDomain);
    console.log("Web research completed, length:", webResearch.length);

    // Step 2: Generate enriched profile using all gathered context
    const enrichedData = await generateEnrichedProfile(
      apiKey,
      sanitizedName,
      emailDomain,
      webResearch
    );

    console.log("Profile enrichment complete");

    return new Response(
      JSON.stringify({
        bio: enrichedData.bio || `${sanitizedName} is excited to connect with fellow guests at this special celebration.`,
        interests: enrichedData.interests || ["Music", "Travel", "Food & Wine"],
        professional_summary: enrichedData.professional_summary || "",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in enrich-profile:", error);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
