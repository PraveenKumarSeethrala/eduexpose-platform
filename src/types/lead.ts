export type LeadStatus =
  | "new"
  | "hot"
  | "warm"
  | "cold"
  | "interested"
  | "follow_up"
  | "not_interested"
  | "call_later"
  | "enrolled";

export const LEAD_STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "hot", label: "Hot" },
  { value: "warm", label: "Warm" },
  { value: "cold", label: "Cold" },
  { value: "interested", label: "Interested" },
  { value: "follow_up", label: "Follow-up" },
  { value: "not_interested", label: "Not Interested" },
  { value: "call_later", label: "Call Later" },
  { value: "enrolled", label: "Enrolled" },
];

export interface Lead {
  id: string;
  lead_code: string;
  full_name: string;
  mobile_number: string;
  email: string;
  college_name: string;
  branch: string;
  current_year: string;
  interested_domain: string;
  preferred_language: string;
  career_goal: string | null;
  preferred_contact_time: string | null;
  message: string | null;
  consent_given: boolean;
  ip_address: string | null;
  user_agent: string | null;
  device_type: string | null;
  referral_source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  landing_page: string | null;
  status: LeadStatus;
  assigned_admin_id: string | null;
  webhook_delivered: boolean;
  confirmation_email_sent: boolean;
  voice_agent_call_status: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadNote {
  id: string;
  lead_id: string;
  admin_id: string | null;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  admin_id: string | null;
  activity_type: string;
  details: Record<string, unknown>;
  created_at: string;
}
