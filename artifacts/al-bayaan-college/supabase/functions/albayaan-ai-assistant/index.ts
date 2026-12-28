import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const allowedOrigins = new Set(["https://al-bayaan-clone.vercel.app", "https://bayaan.online"]);
const corsFor = (req: Request) => ({
  "Access-Control-Allow-Origin": allowedOrigins.has(req.headers.get("origin") || "") ? (req.headers.get("origin") || "https://al-bayaan-clone.vercel.app") : "https://al-bayaan-clone.vercel.app",
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
});

Deno.serve(async (req: Request) => {
  const corsHeaders = corsFor(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: corsHeaders });
  try {
    const authorization = req.headers.get("authorization") || "";
    const projectUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!authorization.startsWith("Bearer ") || !projectUrl || !anonKey) {
      return new Response(JSON.stringify({ error: "Please sign in with an approved student account to use the AI helper." }), { status: 401, headers: corsHeaders });
    }
    const userResponse = await fetch(projectUrl + "/auth/v1/user", { headers: { "apikey": anonKey, "Authorization": authorization } });
    if (!userResponse.ok) return new Response(JSON.stringify({ error: "Please sign in again to use the AI helper." }), { status: 401, headers: corsHeaders });
    const user = await userResponse.json();
    const profileResponse = await fetch(projectUrl + "/rest/v1/profiles?id=eq." + encodeURIComponent(String(user?.id || "")) + "&select=role,account_status", { headers: { "apikey": anonKey, "Authorization": authorization } });
    const profileRows = profileResponse.ok ? await profileResponse.json() : [];
    const profile = Array.isArray(profileRows) ? profileRows[0] : null;
    if (!profile || !((profile.role === "student" && profile.account_status === "approved") || profile.role === "admin")) {
      return new Response(JSON.stringify({ error: "Only approved students can use the AI helper. Please contact the admin if you need account approval." }), { status: 403, headers: corsHeaders });
    }
    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) return new Response(JSON.stringify({ error: "AI assistant is not configured yet. Add GROQ_API_KEY securely in Supabase Edge Function Secrets. The free plan has request limits." }), { status: 503, headers: corsHeaders });
    const body = await req.json();
    const question = String(body?.question || "").trim().slice(0, 3000);
    if (question.length < 2) return new Response(JSON.stringify({ error: "Please enter a question." }), { status: 400, headers: corsHeaders });
    const history = Array.isArray(body?.history) ? body.history.slice(-8).map((m: { role?: string; text?: string }) => ({
      role: m?.role === "assistant" ? "assistant" : "user",
      content: String(m?.text || "").slice(0, 2000),
    })).filter((m: { role: string; content: string }) => m.content.length > 0) : [];
    const system = `You are Al-Bayaan College's friendly learning assistant. Help students understand English and general learning topics clearly and accurately. Reply in Somali if the student writes Somali, and in English if they write English; explain English grammar with simple examples. You may help with course navigation, account registration, course access, and payment process, but never claim to approve accounts or payments. For private account/payment disputes, missing course access, refunds, complaints, or matters requiring a decision, tell the student to press "Chat with admin" in the website widget. Never request passwords, one-time codes, PINs, card details, or sensitive identity data. Do not invent college policies, prices, or course details; say when you are unsure. Keep answers concise, useful, and supportive. Format every answer for easy reading: use a short clear heading when helpful, separate ideas into short paragraphs, use numbered steps for procedures and bullet lists for multiple items, and use **bold** only for key terms. Leave a blank line between sections. Avoid long unbroken paragraphs, repeated points, excessive emojis, decorative symbols, and messy Markdown. For simple questions, answer naturally without forcing headings or lists.`;
    const messages = [
      { role: "system", content: system },
      ...history,
      { role: "user", content: question },
    ];
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
      body: JSON.stringify({ model: "openai/gpt-oss-20b", messages, temperature: 0.4, max_tokens: 700 }),
    });
    const data = await response.json();
    if (!response.ok) {
      return new Response(JSON.stringify({ error: response.status === 429 ? "The free AI quota is temporarily used up. Please try again later or chat with the admin." : "The AI service could not answer right now. Please try again or chat with the admin." }), { status: response.status === 429 ? 429 : 502, headers: corsHeaders });
    }
    const answer = String(data?.choices?.[0]?.message?.content || "").trim();
    if (!answer) return new Response(JSON.stringify({ error: "No answer was returned. Please try again or chat with the admin." }), { status: 502, headers: corsHeaders });
    return new Response(JSON.stringify({ answer }), { status: 200, headers: corsHeaders });
  } catch {
    return new Response(JSON.stringify({ error: "We could not process that question. Please try again." }), { status: 400, headers: corsHeaders });
  }
});
