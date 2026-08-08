"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { hero, trustBadges } from "@/data/site-content";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pb-20 pt-32 sm:pb-28 sm:pt-40">
      {/* animated gradient blobs */}
      <div className="pointer-events-none absolute inset-0 grid-fade-bg" />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-indigo/20 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-signal/15 blur-3xl"
        animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="container-page relative">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          <span className="glass mb-6 inline-flex animate-float items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-indigo-dark">
            <Sparkles className="h-3.5 w-3.5" /> {hero.eyebrow}
          </span>

          <h1 className="text-balance font-display text-4xl font-extrabold leading-[1.1] text-ink sm:text-5xl lg:text-6xl">
            {hero.headline.split(" ").map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05 * i }}
                className={i >= hero.headline.split(" ").length - 4 ? "text-gradient inline-block" : "inline-block"}
              >
                {word}&nbsp;
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-6 max-w-xl text-balance text-lg text-ink/60"
          >
            {hero.subhead}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <Button size="lg" onClick={() => document.getElementById("lead-form")?.scrollIntoView({ behavior: "smooth" })}>
              {hero.primaryCta.label} <ArrowRight className="h-4 w-4" />
            </Button>
            <Link href={hero.secondaryCta.href}>
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                {hero.secondaryCta.label}
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          >
            {trustBadges.map((badge) => (
              <span key={badge} className="text-xs font-semibold uppercase tracking-wide text-ink/40">
                {badge}
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
