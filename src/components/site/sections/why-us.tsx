import { Sparkle } from "lucide-react";
import { whyUs } from "@/data/site-content";
import { Reveal, RevealGroup } from "@/components/site/reveal";

export function WhyUs() {
  return (
    <section id="why-us" className="py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-signal">Why Eduexpose</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">What sets the program apart</h2>
        </Reveal>

        <RevealGroup className="mt-14 grid gap-6 sm:grid-cols-2">
          {whyUs.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.05} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-signal-light text-signal-dark">
                <Sparkle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/60">{item.description}</p>
              </div>
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
