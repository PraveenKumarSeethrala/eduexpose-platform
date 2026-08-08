import { process } from "@/data/site-content";
import { Reveal, RevealGroup } from "@/components/site/reveal";

export function Process() {
  return (
    <section id="process" className="bg-white py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-signal">Process</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">{process.title}</h2>
        </Reveal>

        <RevealGroup className="relative mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="absolute left-0 right-0 top-6 hidden h-px bg-slate-200 lg:block" aria-hidden />
          {process.steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.06} className="relative">
              <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-white">
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{step.description}</p>
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
