"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { PageHero } from "@/components/PageHero";
import { api, ProtectionSummaryResponse } from "@/lib/api";
import { sha1Hex } from "@/lib/hash";

function ComingSoonCard({ title, blurb }: { title: string; blurb: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-6">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-bold text-accent">{title}</p>
        <span className="rounded-full bg-soft/40 px-3 py-1 text-xs font-bold uppercase tracking-wide text-muted">
          Coming soon
        </span>
      </div>
      <p className="mt-2 text-sm text-muted">{blurb}</p>
    </div>
  );
}

export default function ProtectionPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [summary, setSummary] = useState<ProtectionSummaryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api
      .getProtectionSummary()
      .then(setSummary)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load your protection summary."));
  }, [user]);

  async function runBreachCheck() {
    if (!user?.email) return;
    setChecking(true);
    setCheckError(null);
    try {
      const hash = await sha1Hex(user.email.trim().toLowerCase());
      await api.checkEmailBreach(hash);
      const refreshed = await api.getProtectionSummary();
      setSummary(refreshed);
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : "Couldn't run the check right now. Try again shortly.");
    } finally {
      setChecking(false);
    }
  }

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const darkWeb = summary?.dark_web;
  const hasChecked = !!darkWeb?.last_checked;

  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">Protection</h1>
      <p className="mt-2 text-sm text-muted">
        Everything we&apos;re watching on your behalf, in one place.
      </p>

      <PageHero
        src="/brand/family-protect-hero.jpg"
        alt="A daughter helping her mother check something on her phone together"
        eyebrow="Protect the people who matter most"
        heading="Help the ones you love spot it before it's too late."
      />

      {error && (
        <p className="mt-6 rounded-xl bg-danger-soft p-4 text-sm font-semibold text-danger">{error}</p>
      )}

      <div className="mt-8 rounded-2xl border border-accent bg-accent p-6 text-bg">
        <p className="text-xs font-bold uppercase tracking-wide text-bg/60">Dark web monitoring</p>
        <div className="mt-4 grid gap-6 sm:grid-cols-3">
          <div>
            <p className="font-display text-3xl font-bold">
              {darkWeb ? darkWeb.exposures_found.toLocaleString() : "—"}
            </p>
            <p className="mt-1 text-sm text-bg/70">exposures found</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold">
              {darkWeb ? darkWeb.monitored_emails.toLocaleString() : "—"}
            </p>
            <p className="mt-1 text-sm text-bg/70">emails monitored</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold">
              {darkWeb ? darkWeb.monitored_phones.toLocaleString() : "—"}
            </p>
            <p className="mt-1 text-sm text-bg/70">phone numbers monitored</p>
          </div>
        </div>
        {hasChecked ? (
          <p className="mt-5 text-xs text-bg/50">
            Last checked {new Date(darkWeb!.last_checked as string).toLocaleString()}
          </p>
        ) : (
          darkWeb && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                onClick={runBreachCheck}
                disabled={checking}
                className="rounded-full bg-bg px-4 py-2 text-xs font-bold text-accent transition hover:bg-bg/90 disabled:opacity-60"
              >
                {checking ? "Checking…" : "Run a free dark web check"}
              </button>
              <p className="text-xs text-bg/60">No check run yet — we only need your sign-in email.</p>
            </div>
          )
        )}
        {checkError && <p className="mt-3 text-xs font-semibold text-bg">{checkError}</p>}
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ComingSoonCard
          title="Credit monitoring"
          blurb="Alerts on new accounts, hard inquiries, and score changes. Not available yet — no credit data is shown until this ships."
        />
        <ComingSoonCard
          title="Identity theft insurance"
          blurb="Reimbursement coverage if your identity is stolen. Not available yet."
        />
        <ComingSoonCard
          title="Financial account monitoring"
          blurb="Linked bank and card accounts watched for suspicious activity. Not available yet — no account or transaction data is shown until this ships."
        />
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <Link
          href="/check"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-lg font-bold text-accent">Check a message, photo, or phone number</p>
          <p className="mt-2 text-sm text-muted">Run an instant check whenever something looks off.</p>
        </Link>
        <Link
          href="/code-word-check"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-lg font-bold text-accent">Family code word check</p>
          <p className="mt-2 text-sm text-muted">
            Confirm it&apos;s really family on the phone before trusting an urgent request.
          </p>
        </Link>
        <Link
          href="/breach-watch"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-lg font-bold text-accent">Breach Watch — full details</p>
          <p className="mt-2 text-sm text-muted">See which breaches, what data was exposed, and what to do next.</p>
        </Link>
        <Link
          href="/password-checker"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-lg font-bold text-accent">Password checker</p>
          <p className="mt-2 text-sm text-muted">See whether a password has appeared in a known exposure list.</p>
        </Link>
      </div>
    </div>
  );
}
