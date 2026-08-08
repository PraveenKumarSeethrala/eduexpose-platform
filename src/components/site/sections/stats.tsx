"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, motion } from "framer-motion";
import { statCounters, trustBadges } from "@/data/site-content";
import { ShieldCheck, Globe, BadgeCheck } from "lucide-react";
import { Reveal } from "@/components/site/reveal";

function AnimatedCounter({ value, suffix }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1200;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, value]);

  return (
    <span ref={ref} className="font-display text-4xl font-extrabold text-ink sm:text-5xl">
      {display}
      {suffix}
    </span>
  );
}

const icons = [ShieldCheck, Globe, BadgeCheck];

export function Stats() {
  if (statCounters.length === 0) {
    // No verified numeric stats configured yet — show qualitative trust
    // markers instead of ever displaying an invented number.
    return (
      <section className="border-y border-slate-200 bg-white/60 py-10">
        <div className="container-page flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {trustBadges.map((badge, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Reveal key={badge} delay={i * 0.06} className="flex items-center gap-2 text-ink/70">
                <Icon className="h-4 w-4 text-indigo" />
                <span className="text-sm font-semibold">{badge}</span>
              </Reveal>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="border-y border-slate-200 bg-white/60 py-14">
      <div className="container-page grid grid-cols-2 gap-8 sm:grid-cols-4">
        {statCounters.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08} className="text-center">
            <AnimatedCounter value={stat.value} suffix={stat.suffix} />
            <p className="mt-1 text-sm text-ink/50">{stat.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
