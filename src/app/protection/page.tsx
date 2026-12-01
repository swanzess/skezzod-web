"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, ProtectionSummaryResponse } from "@/lib/api";

function ComingSoonCard({ title, blurb }: { title: string; blurb: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-nh-lavender p-6">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-bold text-nh-navy">{title}</p>
        <span className="rounded-full bg-nh-lavender/40 px-3 py-1 text-xs font-bold uppercase tracking-wide text-nh-charcoal/60">
          Coming soon
        </span>
      </div>
      <p className="mt-2 text-sm text-nh-charcoal/60">{blurb}</p>
    </div>
  );
}

export default function ProtectionPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [summary, setSummary] = useState<ProtectionSummaryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-nh-charcoal/50">Loading…</div>;
  }

  const darkWeb = summary?.dark_web;

  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-nh-navy">Protection</h1>
      <p className="mt-2 text-sm text-nh-charcoal/60">
        Everything we&apos;re watching on your behalf, in one place.
      </p>

      {error && (
        <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>
      )}

      <div className="mt-8 rounded-2xl border border-nh-navy bg-nh-navy p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-wide text-white/60">Dark web monitoring</p>
        <div className="mt-4 grid gap-6 sm:grid-cols-3">
          <div>
            <p className="font-display text-3xl font-bold">
              {darkWeb ? darkWeb.exposures_found.toLocaleString() : "—"}
            </p>
            <p className="mt-1 text-sm text-white/70">exposures found</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold">
              {darkWeb ? darkWeb.monitored_emails.toLocaleString() : "—"}
            </p>
            <p className="mt-1 text-sm text-white/70">emails monitored</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold">
              {darkWeb ? darkWeb.monitored_phones.toLocaleString() : "—"}
            </p>
            <p className="mt-1 text-sm text-white/70">phone numbers monitored</p>
          </div>
        </div>
        {darkWeb && (
          <p className="mt-5 text-xs text-white/50">
            Last checked {new Date(darkWeb.last_checked).toLocaleString()}
          </p>
        )}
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
          className="rounded-2xl border border-nh-lavender/70 p-6 transition hover:border-nh-navy"
        >
          <p className="font-display text-lg font-bold text-nh-navy">Check a message, photo, or phone number</p>
          <p className="mt-2 text-sm text-nh-charcoal/60">Run an instant check whenever something looks off.</p>
        </Link>
        <Link
          href="/code-word-check"
          className="rounded-2xl border border-nh-lavender/70 p-6 transition hover:border-nh-navy"
        >
          <p className="font-display text-lg font-bold text-nh-navy">Family code word check</p>
          <p className="mt-2 text-sm text-nh-charcoal/60">
            Confirm it&apos;s really family on the phone before trusting an urgent request.
          </p>
        </Link>
      </div>
    </div>
  );
}
