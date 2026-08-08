import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { domains, type Domain } from "@/data/site-content";
import { Card } from "@/components/ui/card";
import { Reveal, RevealGroup } from "@/components/site/reveal";

export function DomainsGrid({ limit, showHeader = true }: { limit?: number; showHeader?: boolean }) {
  const list: Domain[] = limit ? domains.slice(0, limit) : domains;

  return (
    <section id="domains" className="py-24">
      <div className="container-page">
        {showHeader && (
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-signal">Domains</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
              Choose the track that fits your goal
            </h2>
          </Reveal>
        )}

        <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((domain) => (
            <Reveal key={domain.slug}>
              <Link href={`/domains/${domain.slug}`} className="group block h-full">
                <Card className="flex h-full flex-col hover:-translate-y-1.5 hover:border-indigo/40 hover:shadow-xl">
                  <div className="mb-4 flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-sm font-bold text-white">
                      {domain.title.charAt(0)}
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-ink/20 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink">{domain.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/60">{domain.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {domain.skills.map((skill) => (
                      <span key={skill} className="rounded-full bg-indigo-light px-2.5 py-1 text-xs font-semibold text-indigo-dark">
                        {skill}
                      </span>
                    ))}
                  </div>
                  {domain.verified && (
                    <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-mint">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Publicly listed program
                    </div>
                  )}
                </Card>
              </Link>
            </Reveal>
          ))}
        </RevealGroup>

        {limit && domains.length > limit && (
          <div className="mt-10 text-center">
            <Link href="/domains" className="text-sm font-semibold text-indigo hover:underline">
              View all domains →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
