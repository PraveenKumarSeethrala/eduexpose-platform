import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Lead } from "@/types/lead";

// Fires the lead payload at your n8n (or any) webhook URL, signs
// it with HMAC so the receiving workflow can verify authenticity,
// and logs every attempt to webhook_logs for debugging/replay.
export async function triggerLeadWebhook(lead: Lead): Promise<boolean> {
  const url = process.env.N8N_LEAD_WEBHOOK_URL;
  const secret = process.env.WEBHOOK_SIGNING_SECRET;
  const supabase = getSupabaseAdmin();

  if (!url) {
    await supabase.from("webhook_logs").insert({
      lead_id: lead.id,
      endpoint: "not_configured",
      payload: lead,
      success: false,
      response_body: "N8N_LEAD_WEBHOOK_URL not set",
    });
    return false;
  }

  const payload = {
    event: "lead.created",
    lead_id: lead.id,
    lead_code: lead.lead_code,
    full_name: lead.full_name,
    mobile_number: lead.mobile_number,
    email: lead.email,
    college_name: lead.college_name,
    branch: lead.branch,
    current_year: lead.current_year,
    interested_domain: lead.interested_domain,
    preferred_language: lead.preferred_language,
    career_goal: lead.career_goal,
    preferred_contact_time: lead.preferred_contact_time,
    message: lead.message,
    utm: {
      source: lead.utm_source,
      medium: lead.utm_medium,
      campaign: lead.utm_campaign,
    },
    created_at: lead.created_at,
  };

  const body = JSON.stringify(payload);
  const signature = secret
    ? crypto.createHmac("sha256", secret).update(body).digest("hex")
    : undefined;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(signature ? { "X-Eduexpose-Signature": signature } : {}),
      },
      body,
    });

    const responseText = await res.text().catch(() => "");

    await supabase.from("webhook_logs").insert({
      lead_id: lead.id,
      endpoint: url,
      payload,
      response_status: res.status,
      response_body: responseText.slice(0, 2000),
      success: res.ok,
    });

    return res.ok;
  } catch (err) {
    await supabase.from("webhook_logs").insert({
      lead_id: lead.id,
      endpoint: url,
      payload,
      success: false,
      response_body: err instanceof Error ? err.message : "fetch failed",
    });
    return false;
  }
}
