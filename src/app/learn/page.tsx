import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata = {
  title: "Learn",
  description: "Daily inoculation lessons and the full scam playbook, built to keep you a step ahead of scammers.",
};

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">Learn</h1>
      <p className="mt-1 text-sm text-muted">
        A few minutes a day builds real resistance to the scams that are working right now.
      </p>

      <PageHero
        src="/brand/family-learn-hero.jpg"
        alt="A multigenerational family learning together around a laptop"
        eyebrow="A few minutes a day"
        heading="Build real resistance to the scams working right now."
      />

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/learn/daily"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-xl font-bold text-accent">Daily Inoculation →</p>
          <p className="mt-2 text-sm text-muted">
            A short, five-step lesson on today&apos;s most active scam tactic.
          </p>
        </Link>

        <Link
          href="/learn/playbook"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-xl font-bold text-accent">Scam Playbook →</p>
          <p className="mt-2 text-sm text-muted">
            Browse how the major scams work, searchable and filterable by category.
          </p>
        </Link>

        <Link
          href="/learn/briefing"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-xl font-bold text-accent">This Week in Scams →</p>
          <p className="mt-2 text-sm text-muted">
            Real stories from KrebsOnSecurity, FTC, FBI IC3 and more, summarized daily.
          </p>
        </Link>

        <Link
          href="/learn/quiz"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-xl font-bold text-accent">Spot the Scam →</p>
          <p className="mt-2 text-sm text-muted">
            A quick real-or-scam quiz — build your streak across nine real message examples.
          </p>
        </Link>

        <Link
          href="/learn/watch"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-xl font-bold text-accent">Watch &amp; Learn →</p>
          <p className="mt-2 text-sm text-muted">
            Curated briefings from FTC, FBI, AARP, and CFPB on today&apos;s most active scams.
          </p>
        </Link>

        <Link
          href="/learn/tracks"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-xl font-bold text-accent">Learning Tracks →</p>
          <p className="mt-2 text-sm text-muted">
            Five short courses: AI literacy, digital safety foundations, a senior-focused academy, real-pattern stories, and scam psychology.
          </p>
        </Link>

        <Link
          href="/learn/journey"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-xl font-bold text-accent">My Learning Journey →</p>
          <p className="mt-2 text-sm text-muted">
            Your real progress — Guard Score, streak, and a history of what you&apos;ve completed.
          </p>
        </Link>
      </div>
    </div>
  );
}
