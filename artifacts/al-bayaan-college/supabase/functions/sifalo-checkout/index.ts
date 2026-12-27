import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const apiUser = Deno.env.get("SIFALO_API_USER");
  const apiKey = Deno.env.get("SIFALO_API_KEY");
  const siteUrl = (Deno.env.get("ALBAYAAN_SITE_URL") ?? "https://bayaan.online").replace(/\/$/, "");
  const liveMode = Deno.env.get("SIFALO_ENV") === "live";
  const gatewayUrl = liveMode ? "https://api.sifalopay.com/gateway/" : "https://spay-api.sifalo.net/gateway/";
  const checkoutUrl = liveMode ? "https://pay.sifalo.com/checkout/" : "https://pay.sifalo.net/checkout/";
  if (!url || !anon || !service) return json({ error: "Payment server configuration is incomplete." }, 500);

  const authorization = req.headers.get("Authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return json({ error: "Please sign in before paying." }, 401);
  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(authorization.slice(7));
  if (authError || !authData.user) return json({ error: "Your session is invalid or expired. Sign in again." }, 401);
  if (!apiUser || !apiKey) return json({ error: "Sifalo Pay is not configured yet. The college must add SIFALO_API_USER and SIFALO_API_KEY as Supabase Edge Function secrets." }, 503);

  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: profile, error: profileError } = await admin.from("profiles").select("role,account_status,referral_code_used,referred_by_affiliate_id").eq("id", authData.user.id).maybeSingle();
  if (profileError || !profile || profile.role !== "student" || profile.account_status !== "approved") {
    return json({ error: "Only approved student accounts can make a payment." }, 403);
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid request body." }, 400); }
  const action = String(body.action ?? "");
  const authHeader = "Basic " + btoa(apiUser + ":" + apiKey);

  try {
    if (action === "create") {
      const type = String(body.type ?? "");
      const id = String(body.id ?? "");
      if (!["course", "package"].includes(type) || !/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "Choose a valid course or package." }, 400);
      let title = "";
      let amount = 0;
      if (type === "course") {
        const { data, error } = await admin.from("courses").select("id,title,price,is_published").eq("id", id).maybeSingle();
        if (error) throw error;
        if (!data || !data.is_published) return json({ error: "This course is unavailable." }, 404);
        title = data.title;
        amount = Number(data.price);
      } else {
        const { data, error } = await admin.from("packages").select("id,name,price,is_active").eq("id", id).maybeSingle();
        if (error) throw error;
        if (!data || !data.is_active) return json({ error: "This package is unavailable." }, 404);
        title = data.name;
        amount = Number(data.price);
      }
      if (!Number.isFinite(amount) || amount <= 0) return json({ error: "This offering does not have a valid payment amount." }, 400);

      const originalAmount = amount;
      let discountPercent = 0;
      let referralCode: string | null = null;
      if (profile.referred_by_affiliate_id && profile.referral_code_used) {
        const { data: affiliate, error: affiliateError } = await admin.from("affiliate_accounts")
          .select("user_id,referral_code,status")
          .eq("user_id", profile.referred_by_affiliate_id)
          .eq("referral_code", profile.referral_code_used)
          .eq("status", "active")
          .maybeSingle();
        if (affiliateError) throw affiliateError;
        if (affiliate) {
          const { data: settings, error: settingsError } = await admin.from("affiliate_settings")
            .select("referral_discount_percent").eq("id", true).maybeSingle();
          if (settingsError) throw settingsError;
          discountPercent = Math.min(50, Math.max(0, Number(settings?.referral_discount_percent ?? 10)));
          referralCode = affiliate.referral_code;
        }
      }
      const discountAmount = Math.round((originalAmount * discountPercent / 100 + Number.EPSILON) * 100) / 100;
      amount = Math.round((originalAmount - discountAmount + Number.EPSILON) * 100) / 100;
      if (amount <= 0) return json({ error: "The discounted amount is invalid. Please contact the college." }, 400);

      const orderId = "AB-" + crypto.randomUUID().replace(/-/g, "").toUpperCase();
      const { error: insertError } = await admin.from("sifalo_orders").insert({
        student_id: authData.user.id, offering_type: type, offering_id: id,
        amount, original_amount: originalAmount, discount_percent: discountPercent,
        discount_amount: discountAmount, referral_code: referralCode,
        currency: "USD", order_id: orderId, status: "pending",
      });
      if (insertError) throw insertError;

      const returnUrl = siteUrl + "/checkout.html?payment_return=1&order_id=" + encodeURIComponent(orderId) + "#checkout/" + type + "/" + encodeURIComponent(id);
      const response = await fetch(gatewayUrl, {
        method: "POST",
        headers: { Authorization: authHeader, "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amount.toFixed(2), gateway: "checkout", currency: "USD", return_url: returnUrl }),
        signal: AbortSignal.timeout(120000),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.key || !result.token) {
        await admin.from("sifalo_orders").update({ status: "failed", updated_at: new Date().toISOString() }).eq("order_id", orderId).eq("student_id", authData.user.id);
        console.error("Sifalo checkout session could not be created", response.status);
        return json({ error: "Sifalo Pay could not start checkout. Please retry or use manual payment." }, 502);
      }
      return json({ checkout_url: checkoutUrl + "?key=" + encodeURIComponent(result.key) + "&token=" + encodeURIComponent(result.token), order_id: orderId, title });
    }

    if (action === "verify") {
      const orderId = String(body.order_id ?? "");
      const sid = String(body.sid ?? "");
      if (!/^AB-[A-Z0-9]{32}$/.test(orderId) || !sid || sid.length > 180) return json({ error: "Invalid payment reference." }, 400);
      const { data: order, error: orderError } = await admin.from("sifalo_orders").select("*").eq("order_id", orderId).eq("student_id", authData.user.id).maybeSingle();
      if (orderError) throw orderError;
      if (!order) return json({ error: "This payment order could not be found." }, 404);
      let verified: Record<string, unknown> = {};
      if (order.status !== "paid") {
      const verifyResponse = await fetch(gatewayUrl + "v2/verify.php", {
        method: "POST",
        headers: { Authorization: authHeader, "Content-Type": "application/json" },
        body: JSON.stringify({ sid }),
        signal: AbortSignal.timeout(30000),
      });
      verified = await verifyResponse.json().catch(() => ({}));
      if (!verifyResponse.ok || String(verified.order_id ?? "") !== orderId || String(verified.sid ?? "") !== sid || String(verified.txn_type ?? "DEBIT") !== "DEBIT") return json({ paid: false, status: "pending", message: "We could not verify this payment yet. Please try again shortly." });
      if (String(verified.status) !== "success" || Number(verified.code) !== 601) {
        return json({ paid: false, status: "pending", message: "Sifalo Pay has not confirmed this payment yet. Do not pay again while the transaction is pending." });
      }
      if (Number(verified.amount) !== Number(order.amount) || String(verified.currency ?? "USD").toUpperCase() !== order.currency) {
        console.error("Sifalo amount/currency mismatch", orderId);
        return json({ error: "The payment amount did not match this order. Please contact Al-Bayaan support." }, 409);
      }

      const { error: paidError } = await admin.from("sifalo_orders").update({
        status: "paid", sid, payment_type: String(verified.payment_type ?? "unknown"),
        paid_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }).eq("id", order.id).eq("status", "pending");
      if (paidError) throw paidError;
      }
      const courseIds: string[] = [];
      if (order.offering_type === "course") courseIds.push(order.offering_id);
      else {
        const { data: included, error: includedError } = await admin.from("package_courses").select("course_id").eq("package_id", order.offering_id);
        if (includedError) throw includedError;
        for (const item of included ?? []) courseIds.push(item.course_id);
      }
      if (courseIds.length) {
        for (const courseId of courseIds) {
          const { data: existing, error: existingError } = await admin.from("course_entitlements")
            .select("id").eq("student_id", authData.user.id).eq("course_id", courseId).eq("status", "active").limit(1);
          if (existingError) throw existingError;
          if (!existing?.length) {
            const { error: entitlementError } = await admin.from("course_entitlements").insert({
              student_id: authData.user.id, course_id: courseId,
              source_offering_type: order.offering_type, status: "active",
              starts_at: new Date().toISOString(),
            });
            if (entitlementError) throw entitlementError;
          }
        }
      }
      return json({ paid: true, status: "paid" });
    }
    return json({ error: "Unsupported payment action." }, 400);
  } catch (error) {
    console.error("Sifalo checkout error", error);
    return json({ error: "Payment could not be completed. Please retry or contact Al-Bayaan support." }, 500);
  }
});