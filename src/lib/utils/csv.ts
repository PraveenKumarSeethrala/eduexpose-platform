import type { Lead } from "@/types/lead";

const HEADERS: (keyof Lead)[] = [
  "lead_code",
  "full_name",
  "mobile_number",
  "email",
  "college_name",
  "branch",
  "current_year",
  "interested_domain",
  "preferred_language",
  "career_goal",
  "preferred_contact_time",
  "message",
  "status",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "referral_source",
  "created_at",
];

function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function leadsToCsv(leads: Lead[]): string {
  const rows = [
    HEADERS.join(","),
    ...leads.map((lead) =>
      HEADERS.map((h) => escapeCsvValue(lead[h])).join(",")
    ),
  ];
  // BOM so Excel opens UTF-8 correctly (important for names with
  // non-ASCII characters, common in Indian college names)
  return "\uFEFF" + rows.join("\n");
}
