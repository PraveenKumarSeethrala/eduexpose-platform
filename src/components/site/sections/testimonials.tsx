import { Quote } from "lucide-react";
import { testimonials } from "@/data/site-content";
import { Card } from "@/components/ui/card";
import { Reveal, RevealGroup } from "@/components/site/reveal";

export function Testimonials() {
  return (
    <section id="testimonials" className="bg-white py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-signal">Student Success</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">In their own words</h2>
          <p className="mt-3 text-sm text-ink/50">
            Sample themes shown below — swap in real, consented testimonials via{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">src/data/site-content.ts</code>.
          </p>
        </Reveal>

        <RevealGroup className="mt-14 grid gap-5 sm:grid-cols-2">
          {testimonials.map((t, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <Card className="h-full">
                <Quote className="h-6 w-6 text-indigo/40" />
                <p className="mt-3 text-base leading-relaxed text-ink/80">&ldquo;{t.quote}&rdquo;</p>
                <p className="mt-4 text-sm font-semibold text-ink">{t.name}</p>
                <p className="text-xs text-ink/40">{t.context}</p>
              </Card>
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
