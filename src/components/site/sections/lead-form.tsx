"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { leadFormSchema, type LeadFormValues } from "@/lib/validations/lead";
import { domains, currentYearOptions, languageOptions, contactTimeOptions } from "@/data/site-content";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label, FieldError, Checkbox } from "@/components/ui/field";
import { Reveal } from "@/components/site/reveal";

export function LeadForm() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: { preferred_contact_time: "Anytime" },
  });

  // Capture UTM params + referrer client-side; the API route re-verifies
  // IP/UA/timestamp server-side so none of this is trusted blindly.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    (["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const).forEach((key) => {
      const value = params.get(key);
      if (value) setValue(key, value);
    });
    setValue("referral_source", document.referrer || "direct");
    setValue("landing_page", window.location.pathname);

    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_name: "form_view", page_path: window.location.pathname }),
    }).catch(() => {});
  }, [setValue]);

  const onSubmit = async (values: LeadFormValues) => {
    setSubmitError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      router.push(`/thank-you?ref=${encodeURIComponent(data.leadCode ?? "")}`);
    } catch {
      setSubmitError("Network error — please check your connection and try again.");
    }
  };

  return (
    <section id="lead-form" className="relative overflow-hidden bg-ink py-24">
      <div className="pointer-events-none absolute inset-0 opacity-40 grid-fade-bg [filter:invert(1)]" />
      <div className="container-page relative grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-widest text-signal">Apply Now</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Start your internship application
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/50">
            Fill in your details and a mentor will reach out within 1–2 business days. Every field marked
            required is used to match you to the right domain and mentor.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            {/* Honeypot — hidden from real users, bots often fill every field */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
              aria-hidden="true"
              {...register("website")}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="full_name">Full Name *</Label>
                <Input id="full_name" placeholder="Priya Sharma" error={!!errors.full_name} {...register("full_name")} />
                <FieldError>{errors.full_name?.message}</FieldError>
              </div>

              <div>
                <Label htmlFor="mobile_number">Mobile Number *</Label>
                <Input id="mobile_number" placeholder="9876543210" inputMode="numeric" error={!!errors.mobile_number} {...register("mobile_number")} />
                <FieldError>{errors.mobile_number?.message}</FieldError>
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="email">Email *</Label>
                <Input id="email" type="email" placeholder="you@college.edu" error={!!errors.email} {...register("email")} />
                <FieldError>{errors.email?.message}</FieldError>
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="college_name">College Name *</Label>
                <Input id="college_name" placeholder="Your college / university" error={!!errors.college_name} {...register("college_name")} />
                <FieldError>{errors.college_name?.message}</FieldError>
              </div>

              <div>
                <Label htmlFor="branch">Branch *</Label>
                <Input id="branch" placeholder="CSE, ECE, MBA…" error={!!errors.branch} {...register("branch")} />
                <FieldError>{errors.branch?.message}</FieldError>
              </div>

              <div>
                <Label htmlFor="current_year">Current Year *</Label>
                <Select id="current_year" error={!!errors.current_year} {...register("current_year")}>
                  <option value="">Select year</option>
                  {currentYearOptions.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </Select>
                <FieldError>{errors.current_year?.message}</FieldError>
              </div>

              <div>
                <Label htmlFor="interested_domain">Interested Domain *</Label>
                <Select id="interested_domain" error={!!errors.interested_domain} {...register("interested_domain")}>
                  <option value="">Select domain</option>
                  {domains.map((d) => (
                    <option key={d.slug} value={d.title}>{d.title}</option>
                  ))}
                </Select>
                <FieldError>{errors.interested_domain?.message}</FieldError>
              </div>

              <div>
                <Label htmlFor="preferred_language">Preferred Language *</Label>
                <Select id="preferred_language" error={!!errors.preferred_language} {...register("preferred_language")}>
                  <option value="">Select language</option>
                  {languageOptions.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </Select>
                <FieldError>{errors.preferred_language?.message}</FieldError>
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="career_goal">Career Goal</Label>
                <Input id="career_goal" placeholder="e.g. Break into ML engineering" {...register("career_goal")} />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="preferred_contact_time">Preferred Contact Time</Label>
                <Select id="preferred_contact_time" {...register("preferred_contact_time")}>
                  {contactTimeOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </Select>
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Anything else we should know?" {...register("message")} />
              </div>

              <div className="sm:col-span-2">
                <Checkbox
                  error={!!errors.consent_given}
                  label={
                    <>
                      I consent to Eduexpose contacting me about this application and storing my details for
                      that purpose. *
                    </>
                  }
                  {...register("consent_given")}
                />
                <FieldError>{errors.consent_given?.message}</FieldError>
              </div>
            </div>

            {submitError && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-lg bg-signal-light px-3.5 py-2.5 text-sm font-medium text-signal-dark"
              >
                {submitError}
              </motion.p>
            )}

            <Button type="submit" size="lg" className="mt-6 w-full" loading={isSubmitting}>
              {isSubmitting ? "Submitting…" : "Submit Application"}
            </Button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
