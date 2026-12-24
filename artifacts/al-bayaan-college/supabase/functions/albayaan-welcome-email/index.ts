import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://al-bayaan-clone.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function response(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const emailFrom = Deno.env.get("EMAIL_FROM");
  if (!supabaseUrl || !anonKey || !serviceKey) return response({ error: "Supabase function secrets are incomplete." }, 500);
  if (!resendKey || !emailFrom) return response({ error: "Welcome email is not configured yet. Add RESEND_API_KEY and EMAIL_FROM to Supabase Edge Function secrets." }, 503);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return response({ error: "Authentication required." }, 401);

  const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } });
  const { data: userResult, error: userError } = await userClient.auth.getUser();
  if (userError || !userResult.user) return response({ error: "Invalid session." }, 401);
  const user = userResult.user;
  if (!user.email) return response({ error: "Your Google account did not provide an email address." }, 400);

  // Welcome messages are only sent for newly-created accounts, not every subsequent login.
  const createdAt = Date.parse(user.created_at || "");
  if (!Number.isFinite(createdAt) || Date.now() - createdAt > 15 * 60 * 1000) {
    return response({ ok: true, skipped: true, reason: "This is not a newly-created account." });
  }

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: claimError } = await admin.from("welcome_email_delivery_log").insert({ user_id: user.id, status: "sending" });
  if (claimError) {
    if (claimError.code === "23505") return response({ ok: true, skipped: true, reason: "Welcome email already claimed or sent." });
    return response({ error: "Could not reserve welcome email delivery." }, 500);
  }

  const metadata = user.user_metadata || {};
  const displayName = String(metadata.full_name || metadata.name || metadata.user_name || "Arday").trim().slice(0, 100) || "Arday";
  const safeName = escapeHtml(displayName);
  const logo = "https://al-bayaan-clone.vercel.app/al%20bayaan%20logo.png";
  const html = `<!doctype html><html><body style="margin:0;background:#f3f6f4;font-family:Arial,Helvetica,sans-serif;color:#1f2933"><div style="max-width:620px;margin:24px auto;padding:0 14px"><div style="background:#ffffff;border:1px solid #e3e9e5;border-radius:18px;overflow:hidden"><div style="padding:28px 24px;text-align:center;background:#f8fbf9"><img src="${logo}" alt="Al-Bayaan College" width="100" style="max-width:100px;height:auto;display:inline-block"><p style="margin:14px 0 0;color:#28714f;font-size:12px;font-weight:bold;letter-spacing:2px">AL-BAYAAN COLLEGE</p></div><div style="padding:30px 28px"><h1 style="font-size:25px;line-height:1.3;margin:0 0 18px;color:#163b2b">Ku soo dhowow Al-Bayaan, ${safeName}! 🎓</h1><p style="font-size:16px;line-height:1.8;margin:0 0 14px">Waan ku faraxsanahay inaad qayb ka noqotay bulshada waxbarashada ee Al-Bayaan College. Akoonkaaga ardayga waa la sameeyey, waxaadna hadda ka bilaabi kartaa safarkaaga aqooneed.</p><p style="font-size:15px;line-height:1.8;margin:0 0 8px"><strong>Waxaad hadda samayn kartaa:</strong></p><ul style="font-size:15px;line-height:1.9;padding-left:22px"><li>Fur Dashboard-kaaga gaarka ah.</li><li>Baadh koorsooyinka iyo casharrada la heli karo.</li><li>La soco horumarkaaga waxbarasho markaad koorsooyinka gasho.</li></ul><div style="text-align:center;margin:28px 0"><a href="https://al-bayaan-clone.vercel.app/dashboard.html" style="background:#176b4d;color:#fff;text-decoration:none;padding:14px 24px;border-radius:9px;font-size:15px;font-weight:bold;display:inline-block">Fur Dashboard-kayga</a></div><p style="font-size:15px;line-height:1.8;margin:0">Waxaan kuu rajaynaynaa waxbarasho miro-dhal ah iyo guul joogto ah. Haddii aad u baahan tahay caawimaad, la xiriir maamulka Al-Bayaan.</p><p style="margin:26px 0 0;line-height:1.7">Mahadsanid,<br><strong>Kooxda Al-Bayaan College</strong></p></div><div style="background:#f8fbf9;padding:18px 24px;text-align:center;color:#6b7280;font-size:12px;line-height:1.7">Fariintan waxaa laguu soo diray sababtoo ah waxaad samaysatay akoon Al-Bayaan College.<br>© Al-Bayaan College · Waxbarasho tayo leh, meel kasta.</div></div></div></body></html>`;

  try {
    const mail = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: emailFrom,
        to: [user.email],
        subject: `Ku soo dhowow Al-Bayaan College, ${displayName}`,
        html,
        text: `Ku soo dhowow Al-Bayaan College, ${displayName}! Akoonkaaga ardayga waa diyaar. Fur Dashboard-kaaga: https://al-bayaan-clone.vercel.app/dashboard.html. Waxaan kuu rajaynaynaa waxbarasho miro-dhal ah. — Kooxda Al-Bayaan College`,
      }),
    });
    if (!mail.ok) {
      const details = await mail.text();
      await admin.from("welcome_email_delivery_log").delete().eq("user_id", user.id);
      console.error("Resend request failed:", mail.status, details);
      return response({ error: "Email provider rejected the message. Check EMAIL_FROM domain verification and RESEND_API_KEY." }, 502);
    }
    await admin.from("welcome_email_delivery_log").update({ status: "sent", sent_at: new Date().toISOString() }).eq("user_id", user.id);
    return response({ ok: true, sent: true });
  } catch (error) {
    await admin.from("welcome_email_delivery_log").delete().eq("user_id", user.id);
    console.error("Welcome email failed:", error);
    return response({ error: "Could not send welcome email." }, 502);
  }
});