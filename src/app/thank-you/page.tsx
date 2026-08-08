import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { company } from "@/data/site-content";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Application Received", robots: { index: false } };

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const params = await searchParams;
  return (
    <>
      <Navbar />
      <main className="flex min-h-[80vh] items-center pt-24">
        <div className="container-page max-w-lg py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint-light text-mint">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-bold text-ink">Application received!</h1>
          <p className="mt-3 text-ink/60">
            Thanks for applying to {company.brandName}. A mentor will reach out within 1–2 business days.
          </p>
          {params.ref && (
            <p className="mt-4 inline-block rounded-full bg-slate-100 px-4 py-1.5 text-sm font-mono font-semibold text-ink/70">
              Reference: {params.ref}
            </p>
          )}
          <p className="mt-6 text-sm text-ink/50">
            Check <strong>{company.contact.supportEmail}</strong> is not blocked in your spam filter — that's
            where we'll follow up from.
          </p>
          <Link href="/">
            <Button variant="outline" className="mt-8">Back to homepage</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
