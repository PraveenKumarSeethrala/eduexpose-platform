import { z } from "zod";

// Server AND client share this schema so validation can never
// drift between the form and the API route.
export const leadFormSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Enter your full name")
    .max(100, "That name looks too long"),
  mobile_number: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  college_name: z.string().trim().min(2, "Enter your college name").max(150),
  branch: z.string().trim().min(2, "Enter your branch").max(100),
  current_year: z.enum(["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduate"], {
    errorMap: () => ({ message: "Select your current year" }),
  }),
  interested_domain: z.string().trim().min(2, "Select a domain"),
  preferred_language: z.enum(["English", "Hindi", "Telugu", "Tamil", "Other"], {
    errorMap: () => ({ message: "Select a preferred language" }),
  }),
  career_goal: z.string().trim().max(200).optional().or(z.literal("")),
  preferred_contact_time: z
    .enum(["Morning", "Afternoon", "Evening", "Anytime"])
    .optional(),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
  consent_given: z.literal(true, {
    errorMap: () => ({ message: "Please accept the consent checkbox to continue" }),
  }),
  // hidden / auto-populated fields sent from the client
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utm_term: z.string().optional(),
  utm_content: z.string().optional(),
  referral_source: z.string().optional(),
  landing_page: z.string().optional(),
  // honeypot — real users never fill this in; bots often do
  website: z.string().max(0, "Bot detected").optional(),
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;
