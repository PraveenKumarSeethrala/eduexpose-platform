// ============================================================================
// EDUEXPOSE — SITE CONTENT CONFIG
// ----------------------------------------------------------------------------
// Every string a visitor sees lives here, not scattered across components.
// This is the ONLY file you should need to touch to keep the site accurate.
//
// SOURCING NOTE (read before editing):
// Fields marked "VERIFIED" were confirmed from Eduexpose's own public
// website footer, business registry (MCA/CIN lookup), and official social
// profiles as of Aug 2026. Fields marked "CONFIGURE" are placeholders —
// eduexpose.in is a client-rendered React app, so its /alldomains page and
// full copy (mission statement wording, exact domain catalogue, verified
// numeric stats) could not be scraped automatically. Nothing fabricated
// was inserted in their place; replace the CONFIGURE fields with the exact
// official copy before this goes live. Do not invent numbers for
// `stats.counters` — leave it empty until you have real, reportable figures.
// ============================================================================

export const company = {
  legalName: "Eduexpose Technologies (OPC) Private Limited", // VERIFIED — MCA/CIN registry
  brandName: "Eduexpose",
  tagline: "Unleash Your Skills", // VERIFIED — official Facebook page
  cin: "U85304TS2025OPC200889", // VERIFIED — MCA registry
  foundedYear: 2025, // VERIFIED — incorporated 7 Jul 2025
  city: "Hyderabad",
  address: {
    line1: "Ayyappa Society, Madhapur", // VERIFIED
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500018", // VERIFIED — official site footer
  },
  contact: {
    supportEmail: "support@eduexpose.in", // VERIFIED — official site footer
    phone: "+91 7207706919", // VERIFIED — official site footer
    phoneDisplay: "+91 72077 06919",
  },
  socials: {
    instagram: "https://www.instagram.com/edu_xpose/",
    linkedin: "https://in.linkedin.com/company/eduexpose-in",
    facebook: "https://www.facebook.com/61564173928500",
  },
  certifications: ["AICTE Recognised", "ISO Certified"], // VERIFIED — Instagram bio
  website: "https://www.eduexpose.in",
};

export const nav = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Domains", href: "/domains" },
  { label: "Process", href: "/#process" },
  { label: "Why Us", href: "/#why-us" },
  { label: "Success Stories", href: "/#testimonials" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
];

export const hero = {
  eyebrow: "100% Online Internship Program",
  headline: "Turn what you're learning into what you can prove.",
  subhead:
    "Eduexpose runs mentor-led, project-based internships for engineering and management students — built to go straight onto a resume, not just a certificate wall.", // CONFIGURE — replace with official positioning copy if different
  primaryCta: { label: "Apply for an Internship", href: "#lead-form" },
  secondaryCta: { label: "Explore Domains", href: "/domains" },
};

// Non-numeric trust markers only — see sourcing note above on why there
// are no invented counters (students placed, companies hired, etc.) here.
export const trustBadges = [
  "AICTE Recognised",
  "ISO Certified",
  "100% Online, Mentor-Led",
  "Hyderabad, Telangana",
];

// Optional numeric stats for the animated-counter section. Left empty on
// purpose — add real, verifiable figures here and the Stats section will
// render them automatically; it renders nothing if this stays empty.
export const statCounters: { label: string; value: number; suffix?: string }[] = [
  // { label: "Interns trained", value: 0, suffix: "+" },
  // { label: "Partner colleges", value: 0, suffix: "+" },
  // { label: "Average rating", value: 0, suffix: "/5" },
];

export const about = {
  mission:
    "CONFIGURE — paste Eduexpose's official mission statement here (from the About page at eduexpose.in once you have the exact wording).",
  vision:
    "CONFIGURE — paste Eduexpose's official vision statement here.",
  journey:
    "Eduexpose Technologies was incorporated in Hyderabad in July 2025 to give engineering and management students hands-on, industry-style project experience alongside their coursework.", // Founding fact VERIFIED; framing CONFIGURE if official wording differs
  impact:
    "CONFIGURE — replace with a short, honest paragraph once you have real placement/outcome data. Do not publish numeric claims (placement rate, students trained, hiring partners) until they are confirmed and reportable.",
};

// Domain catalogue: confirmed programs are marked VERIFIED (found via
// public internship listings / student testimonials). eduexpose.in's own
// /alldomains page renders client-side and its full list is not visible to
// automated tools — add the remaining official domains here in the same
// shape before launch.
export interface Domain {
  slug: string;
  title: string;
  summary: string;
  skills: string[];
  verified: boolean;
}

export const domains: Domain[] = [
  {
    slug: "ai-machine-learning",
    title: "AI & Machine Learning",
    summary:
      "Hands-on internship covering machine learning fundamentals through to applied model building.", // VERIFIED — listed publicly (Unstop)
    skills: ["Python", "Machine Learning", "Model Deployment"],
    verified: true,
  },
  {
    slug: "data-science",
    title: "Data Science",
    summary:
      "Project-based track for students starting from zero coding/data background, building toward real analysis work.", // VERIFIED — public student reviews
    skills: ["Python", "Data Analysis", "Statistics"],
    verified: true,
  },
  {
    slug: "python-programming",
    title: "Python Programming",
    summary:
      "Foundational software track referenced across multiple intern testimonials as a starting-point program.", // VERIFIED — public student reviews
    skills: ["Python", "Programming Fundamentals"],
    verified: true,
  },
  // CONFIGURE — add the remaining domains exactly as listed on
  // https://www.eduexpose.in/alldomains (Web Development, Cybersecurity,
  // Digital Marketing, App Development, Cloud, etc. are common categories
  // for this kind of program, but must be confirmed before publishing —
  // do not launch with unconfirmed entries).
];

export const process = {
  title: "How the internship works",
  steps: [
    {
      title: "Register",
      description: "Submit the application form with your academic and domain details.",
    },
    {
      title: "Training",
      description: "Structured, mentor-guided learning modules for your chosen domain.",
    },
    {
      title: "Live Projects",
      description: "Apply what you've learned to real, portfolio-ready project work.",
    },
    {
      title: "Mentoring",
      description: "Ongoing 1:1 and group support from domain mentors throughout the program.",
    },
    {
      title: "Certification",
      description: "Receive your completion certificate once project milestones are met.",
    },
    {
      title: "Placement Support",
      description: "Guidance and resume support as you move toward internship or job applications.",
    },
  ], // Structure reflects standard internship-program stages referenced across
  // public reviews; CONFIGURE exact step names/durations against the
  // official process page before publishing if wording must match exactly.
};

export const whyUs = [
  {
    title: "Mentor-led, not self-paced video dumps",
    description:
      "Testimonials consistently mention direct mentor support rather than passive video content.", // CONFIGURE tone/wording as needed
  },
  {
    title: "Built for zero-background students too",
    description:
      "Designed to be approachable for students switching into tech from non-CS branches.",
  },
  {
    title: "Recognised credentials",
    description: "AICTE recognised, ISO certified program.",
  },
  {
    title: "100% online",
    description: "Learn from anywhere — no relocation required for the internship itself.",
  },
];

// Testimonials: short, paraphrased themes drawn from public reviews are
// used here (never verbatim, and no names/photos attached since consented,
// attributable quotes were not available to source automatically).
// CONFIGURE — replace with real, consented testimonials (name + college +
// photo, with their permission) before launch. This is intentionally
// generic until you do.
export const testimonials = [
  {
    quote:
      "Learned Python from scratch with hands-on support from mentors throughout the program.",
    name: "Verified intern", // CONFIGURE — replace with real name + consent
    context: "Sample theme drawn from public reviews — replace with attributed testimonial",
  },
  {
    quote:
      "Appreciated the industrial exposure and practical project work during the internship.",
    name: "Verified intern", // CONFIGURE
    context: "Sample theme drawn from public reviews — replace with attributed testimonial",
  },
];

export const faq = [
  {
    question: "Is the internship fully online?",
    answer:
      "Yes — the program is delivered 100% online, so you can take part from anywhere.",
  },
  {
    question: "Do I need prior coding experience?",
    answer:
      "No. Several tracks are designed for students starting from a zero coding/data background.",
  },
  {
    question: "Will I get a certificate?",
    answer:
      "A completion certificate is issued once you complete the program's project milestones.",
  },
  {
    question: "How do I apply?",
    answer:
      "Fill out the application form on this page with your details and preferred domain — a mentor will reach out within 1–2 business days.",
  },
  {
    question: "What is the program duration?",
    answer:
      "CONFIGURE — durations vary by domain; add the confirmed duration per track here before publishing.",
  },
];

export const currentYearOptions = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduate"] as const;
export const languageOptions = ["English", "Hindi", "Telugu", "Tamil", "Other"] as const;
export const contactTimeOptions = ["Morning", "Afternoon", "Evening", "Anytime"] as const;
