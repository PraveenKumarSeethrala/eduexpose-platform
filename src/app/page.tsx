import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/site/sections/hero";
import { Stats } from "@/components/site/sections/stats";
import { About } from "@/components/site/sections/about";
import { DomainsGrid } from "@/components/site/sections/domains-grid";
import { Process } from "@/components/site/sections/process";
import { WhyUs } from "@/components/site/sections/why-us";
import { Testimonials } from "@/components/site/sections/testimonials";
import { FAQ } from "@/components/site/sections/faq";
import { LeadForm } from "@/components/site/sections/lead-form";
import { Contact } from "@/components/site/sections/contact";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <About />
        <DomainsGrid limit={6} />
        <Process />
        <WhyUs />
        <Testimonials />
        <FAQ />
        <LeadForm />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
