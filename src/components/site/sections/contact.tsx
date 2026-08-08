import { Mail, Phone, MapPin, Instagram, Linkedin, Facebook } from "lucide-react";
import { company } from "@/data/site-content";
import { Reveal } from "@/components/site/reveal";

export function Contact() {
  const mapQuery = encodeURIComponent(
    `${company.address.line1}, ${company.address.city}, ${company.address.state} ${company.address.pincode}`
  );

  return (
    <section id="contact" className="bg-white py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-signal">Contact</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">Talk to us</h2>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          <Reveal className="overflow-hidden rounded-2xl border border-slate-200">
            <iframe
              title="Eduexpose location"
              src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`}
              className="h-80 w-full lg:h-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Reveal>

          <Reveal delay={0.1} className="rounded-2xl border border-slate-200 p-8">
            <ul className="space-y-5">
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-indigo" />
                <div>
                  <p className="text-sm font-semibold text-ink">Address</p>
                  <p className="text-sm text-ink/60">
                    {company.address.line1}, {company.address.city}, {company.address.state}{" "}
                    {company.address.pincode}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-indigo" />
                <div>
                  <p className="text-sm font-semibold text-ink">Email</p>
                  <a href={`mailto:${company.contact.supportEmail}`} className="text-sm text-ink/60 hover:text-indigo">
                    {company.contact.supportEmail}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-indigo" />
                <div>
                  <p className="text-sm font-semibold text-ink">Phone</p>
                  <a href={`tel:${company.contact.phone}`} className="text-sm text-ink/60 hover:text-indigo">
                    {company.contact.phoneDisplay}
                  </a>
                </div>
              </li>
            </ul>

            <div className="mt-7 flex gap-3 border-t border-slate-100 pt-6">
              <a href={company.socials.instagram} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-ink/60 hover:border-indigo hover:text-indigo">
                <Instagram className="h-4.5 w-4.5" />
              </a>
              <a href={company.socials.linkedin} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-ink/60 hover:border-indigo hover:text-indigo">
                <Linkedin className="h-4.5 w-4.5" />
              </a>
              <a href={company.socials.facebook} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-ink/60 hover:border-indigo hover:text-indigo">
                <Facebook className="h-4.5 w-4.5" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
