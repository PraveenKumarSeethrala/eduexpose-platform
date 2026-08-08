import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { domains } from "@/data/site-content";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Button } from "@/components/ui/button";

export function generateStaticParams() {
  return domains.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const domain = domains.find((d) => d.slug === slug);
  if (!domain) return {};
  return { title: domain.title, description: domain.summary };
}

export default async function DomainDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const domain = domains.find((d) => d.slug === slug);
  if (!domain) notFound();

  return (
    <>
      <Navbar />
      <main className="pt-28">
        <div className="container-page max-w-3xl py-16">
          <Link href="/domains" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 hover:text-indigo">
            <ArrowLeft className="h-4 w-4" /> All domains
          </Link>

          <h1 className="mt-6 font-display text-4xl font-extrabold text-ink">{domain.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink/60">{domain.summary}</p>

          {domain.verified && (
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-mint-light px-3 py-1 text-xs font-semibold text-mint">
              <CheckCircle2 className="h-3.5 w-3.5" /> Publicly listed program
            </div>
          )}

          <h2 className="mt-10 font-display text-lg font-bold text-ink">Skills you'll work with</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {domain.skills.map((skill) => (
              <span key={skill} className="rounded-full bg-indigo-light px-3 py-1.5 text-sm font-semibold text-indigo-dark">
                {skill}
              </span>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-ink/60">
              Ready to apply for the <strong className="text-ink">{domain.title}</strong> track?
            </p>
            <Link href={`/#lead-form`}>
              <Button className="mt-4">Apply for this domain</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
