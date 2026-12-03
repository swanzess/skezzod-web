"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { IconSearch, IconPeople, IconBrain, IconChart } from "@/components/icons";

const FEATURES = [
  {
    Icon: IconSearch,
    title: "Instant checks",
    text: "Paste any suspicious text, link, or call transcript and get a verdict in seconds.",
  },
  {
    Icon: IconPeople,
    title: "Whole-family protection",
    text: "Add parents, grandparents, and kids to one account and watch over everyone at once.",
  },
  {
    Icon: IconBrain,
    title: "AI-powered detection",
    text: "Trained on thousands of real scam patterns, updated continuously as new ones emerge.",
  },
  {
    Icon: IconChart,
    title: "Live community intel",
    text: "See what scams are trending this week, sourced from real checks across the community.",
  },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // The pitch is for people deciding whether to sign up — once someone is
  // signed in, send them straight to the app instead of the landing page
  // (and its "Get protected" / "Sign up" CTAs aimed at a visitor, not them).
  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  if (loading || user) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#052e34]">
        <Image
          src="/brand/family-hero.jpg"
          alt="Multigenerational family together, surrounded by a symbolic protective shield"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[78%_center] sm:object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#052e34] via-[#052e34]/85 to-transparent sm:bg-gradient-to-r sm:from-[#03282e]/95 sm:via-[#03282e]/55 sm:to-transparent" />

        <div className="relative mx-auto flex min-h-[560px] max-w-6xl items-end px-5 pb-10 pt-[46vw] sm:min-h-[640px] sm:items-center sm:pb-16 sm:pt-20">
          <div className="max-w-md">
            <span className="text-xs font-bold tracking-[0.2em] text-[#a9efda]">
              PAUSE. CHECK. PROTECT.
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl">
              Protect yourself and your family from scams
            </h1>
            <p className="mt-5 text-lg text-[#d2e8e6]">
              Check any suspicious text, link, or call instantly. Free to start — no credit card required.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="rounded-full bg-[#b9f4df] px-7 py-3.5 text-sm font-bold text-[#073b37] transition hover:bg-[#a3ecd1]"
              >
                Get protected — it&apos;s free
              </Link>
              <Link
                href="/check"
                className="rounded-full border border-[#a8d7d2] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Try a check
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-accent sm:text-4xl">
            Everything you need to stay a step ahead
          </h2>
          <p className="mt-4 text-ink/70">
            Built for the whole family — from the first scam text to a lifetime of safer logins.
          </p>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-line/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft/40">
                <Icon />
              </div>
              <h3 className="mt-4 font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Gradient divider band */}
      <section className="mx-auto max-w-6xl px-5">
        <div className="h-px w-full bg-line" />
      </section>

      {/* Pricing teaser pulled until core functionality is fully validated
          and Stripe is wired back in — see /pricing (now a redirect) and
          Navbar/Footer for the same change. */}

      {/* Final CTA */}
      <section className="bg-soft">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-20 text-center">
          <h2 className="font-display text-3xl font-bold text-accent sm:text-4xl">
            Scams move fast. So should you.
          </h2>
          <p className="mt-4 text-ink/70">
            Join NeriNest today — free forever on the basics, upgrade when you need more.
          </p>
          <Link
            href="/signup"
            className="mt-8 rounded-full bg-accent px-8 py-3.5 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            Get protected — it&apos;s free
          </Link>
        </div>
      </section>
    </div>
  );
}
