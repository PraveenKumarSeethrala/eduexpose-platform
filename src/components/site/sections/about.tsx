import { Target, Eye, Route, TrendingUp } from "lucide-react";
import { about } from "@/data/site-content";
import { Card } from "@/components/ui/card";
import { Reveal, RevealGroup } from "@/components/site/reveal";

const blocks = [
  { icon: Target, title: "Mission", body: about.mission },
  { icon: Eye, title: "Vision", body: about.vision },
  { icon: Route, title: "Journey", body: about.journey },
  { icon: TrendingUp, title: "Impact", body: about.impact },
];

export function About() {
  return (
    <section id="about" className="py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-signal">About Eduexpose</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
            Built to make internships mean something
          </h2>
        </Reveal>

        <RevealGroup className="mt-14 grid gap-5 sm:grid-cols-2">
          {blocks.map(({ icon: Icon, title, body }) => (
            <Reveal key={title}>
              <Card className="h-full hover:-translate-y-1 hover:shadow-xl">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-light text-indigo">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 font-display text-lg font-bold text-ink">{title}</h3>
                <p className="text-sm leading-relaxed text-ink/60">{body}</p>
              </Card>
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
