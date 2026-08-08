import type { Metadata } from "next";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { DomainsGrid } from "@/components/site/sections/domains-grid";

export const metadata: Metadata = {
  title: "Internship Domains",
  description: "Browse every internship domain offered by Eduexpose.",
};

export default function DomainsPage() {
  return (
    <>
      <Navbar />
      <main className="pt-28">
        <DomainsGrid />
      </main>
      <Footer />
    </>
  );
}
