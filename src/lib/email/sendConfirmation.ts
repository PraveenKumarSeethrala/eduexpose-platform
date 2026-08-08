import { Resend } from "resend";
import type { LeadFormValues } from "@/lib/validations/lead";

// Uses Resend's free tier (3,000 emails/month). If RESEND_API_KEY
// isn't set, this silently no-ops so local dev / early setup
// doesn't crash the lead-submission flow.
export async function sendConfirmationEmail(
  lead: LeadFormValues,
  leadCode: string
): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    return { sent: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from,
      to: lead.email,
      subject: `We've received your application, ${lead.full_name.split(" ")[0]}`,
      html: buildEmailHtml(lead, leadCode),
    });
    return { sent: true };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : "unknown error" };
  }
}

function buildEmailHtml(lead: LeadFormValues, leadCode: string): string {
  return `
  <div style="font-family: -apple-system, Helvetica, Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #11121A;">
    <h2 style="color:#3B2FD4;">Thanks, ${escapeHtml(lead.full_name.split(" ")[0])} 👋</h2>
    <p>We've received your application for the <strong>${escapeHtml(
      lead.interested_domain
    )}</strong> internship track at Eduexpose.</p>
    <p>Your reference ID is <strong>${leadCode}</strong> — keep it handy if you contact us.</p>
    <p>One of our mentors will reach out during your preferred time window${
      lead.preferred_contact_time ? ` (${escapeHtml(lead.preferred_contact_time)})` : ""
    } within 1–2 business days.</p>
    <p style="margin-top:24px; font-size:13px; color:#666;">Eduexpose Technologies (OPC) Pvt. Ltd. · Madhapur, Hyderabad</p>
  </div>`;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
