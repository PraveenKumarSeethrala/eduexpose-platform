import Link from "next/link";
import { Instagram, Linkedin, Facebook, Mail, Phone, MapPin } from "lucide-react";
import { company, nav } from "@/data/site-content";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-sm font-bold text-white">
              E
            </span>
            {company.brandName}
          </div>
          <p className="mt-3 max-w-xs text-sm text-ink/60">{company.tagline}</p>
          <div className="mt-4 flex gap-3">
            <SocialLink href={company.socials.instagram} label="Instagram"><Instagram className="h-4 w-4" /></SocialLink>
            <SocialLink href={company.socials.linkedin} label="LinkedIn"><Linkedin className="h-4 w-4" /></SocialLink>
            <SocialLink href={company.socials.facebook} label="Facebook"><Facebook className="h-4 w-4" /></SocialLink>
          </div>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink">Explore</h4>
          <ul className="space-y-2 text-sm text-ink/60">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-indigo">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink">Contact</h4>
          <ul className="space-y-2.5 text-sm text-ink/60">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              {company.address.line1}, {company.address.city}, {company.address.state} {company.address.pincode}
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" />
              <a href={`mailto:${company.contact.supportEmail}`} className="hover:text-indigo">
                {company.contact.supportEmail}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" />
              <a href={`tel:${company.contact.phone}`} className="hover:text-indigo">
                {company.contact.phoneDisplay}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink">Legal</h4>
          <p className="text-sm text-ink/60">{company.legalName}</p>
          <p className="mt-1 text-xs text-ink/40">CIN: {company.cin}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {company.certifications.map((c) => (
              <span key={c} className="rounded-full bg-mint-light px-2.5 py-1 text-xs font-semibold text-mint">
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 py-5">
        <p className="container-page text-center text-xs text-ink/40">
          © {new Date().getFullYear()} {company.legalName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-ink/60 transition-colors hover:border-indigo hover:text-indigo"
    >
      {children}
    </a>
  );
}
