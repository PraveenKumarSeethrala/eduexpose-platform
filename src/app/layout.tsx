import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Manrope, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { company } from "@/data/site-content";
import "./globals.css";

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${company.brandName} — ${company.tagline}`,
    template: `%s · ${company.brandName}`,
  },
  description:
    "Mentor-led, project-based online internships in AI & Machine Learning, Data Science, Python and more. AICTE recognised, ISO certified.",
  keywords: [
    "Eduexpose",
    "internship",
    "AI internship",
    "Data Science internship",
    "Python internship",
    "student internship Hyderabad",
    "AICTE internship",
  ],
  authors: [{ name: company.legalName }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: company.brandName,
    title: `${company.brandName} — ${company.tagline}`,
    description:
      "Mentor-led, project-based online internships for engineering and management students.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${company.brandName} — ${company.tagline}`,
    description:
      "Mentor-led, project-based online internships for engineering and management students.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: company.legalName,
    alternateName: company.brandName,
    url: company.website,
    email: company.contact.supportEmail,
    telephone: company.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.address.line1,
      addressLocality: company.address.city,
      addressRegion: company.address.state,
      postalCode: company.address.pincode,
      addressCountry: "IN",
    },
    sameAs: Object.values(company.socials),
  };

  return (
    <ClerkProvider
      signInUrl={process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL}
      afterSignOutUrl="/"
    >
      <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
        <body>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
