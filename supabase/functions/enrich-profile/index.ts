import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// Restrict CORS to known origins only
const ALLOWED_ORIGINS = [
  "https://id-preview--325412b1-bf2f-4b89-b2b8-9a24b50b3c9f.lovable.app",
  "http://localhost:5173",
  "http://localhost:8080",
  "http://localhost:3000",
];

const getCorsHeaders = (origin: string | null) => {
  // Check if the origin is in our allowed list
  const isAllowed = origin && ALLOWED_ORIGINS.includes(origin);
  
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
};

serve(async (req) => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { displayName, email } = await req.json();

    // Validate displayName exists and is a string
    if (!displayName || typeof displayName !== 'string') {
      return new Response(
        JSON.stringify({ error: "Display name is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Sanitize and validate displayName
    const sanitizedName = displayName.trim();
    
    // Length validation
    if (sanitizedName.length < 1 || sanitizedName.length > 100) {
      return new Response(
        JSON.stringify({ error: "Display name must be 1-100 characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Character validation - allow unicode letters, spaces, hyphens, apostrophes, periods
    if (!/^[\p{L}\p{N}\s\-'.]+$/u.test(sanitizedName)) {
      return new Response(
        JSON.stringify({ error: "Display name contains invalid characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate email if provided
    let sanitizedEmail: string | undefined;
    if (email) {
      if (typeof email !== 'string' || email.length > 254) {
        return new Response(
          JSON.stringify({ error: "Invalid email format" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return new Response(
          JSON.stringify({ error: "Invalid email format" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      sanitizedEmail = email.trim();
    }

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    // Generate a flattering, professional bio using AI
    // Escape quotes in name to prevent prompt injection
    const safeName = sanitizedName.replace(/"/g, '');
    const safeEmailDomain = sanitizedEmail ? sanitizedEmail.split('@')[1]?.replace(/"/g, '') || '' : '';
    
    const prompt = `You are helping create a professional networking profile bio. Based on the person's name "${safeName}"${safeEmailDomain ? ` and email domain "${safeEmailDomain}"` : ''}, generate:

1. A warm, professional bio (2-3 sentences max) that is:
   - Flattering but authentic-sounding
   - Focuses on being approachable and interesting
   - Suitable for a wedding/event networking context
   - Does NOT make up specific job titles, companies, or achievements

2. 3 likely interests from this list that might suit someone attending a wedding: Music, Travel, Food & Wine, Photography, Art, Sports, Outdoors, Tech, Books, Film, Fashion, Wellness, Gaming, Dance, Cooking

Respond ONLY in this exact JSON format, no other text:
{"bio": "Your generated bio here", "interests": ["Interest1", "Interest2", "Interest3"]}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You generate professional, flattering profile content. Always respond with valid JSON only." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";
    
    // Parse the JSON response
    let enrichedData: { bio: string; interests: string[] } = { bio: "", interests: [] };
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        enrichedData = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      // Fallback to basic bio
      enrichedData = {
        bio: `${displayName} is excited to connect with fellow guests at this special celebration.`,
        interests: ["Music", "Travel", "Food & Wine"]
      };
    }

    return new Response(
      JSON.stringify({
        bio: enrichedData.bio || `${displayName} is excited to connect with fellow guests at this special celebration.`,
        interests: enrichedData.interests || ["Music", "Travel", "Food & Wine"],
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
