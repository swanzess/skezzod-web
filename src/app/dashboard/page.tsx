"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, StatsResponse } from "@/lib/api";
import { PLANS } from "@/lib/plans";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [stats, setStats] = useState<StatsResponse | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (user) api.getStats().then(setStats).catch(() => setStats(null));
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const plan = PLANS[user.plan];

  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-accent">Hi, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-sm text-muted">
            You&apos;re on the <strong>{plan.name}</strong> plan.
          </p>
        </div>
        {user.plan === "free" && (
          <Link
            href="/pricing"
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            Upgrade plan
          </Link>
        )}
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/check"
          className="rounded-2xl border border-accent bg-accent p-6 text-bg transition hover:bg-accent/90"
        >
          <p className="font-display text-xl font-bold">Check a message</p>
          <p className="mt-2 text-sm text-bg/70">Paste a text, email, or link for an instant verdict.</p>
        </Link>

        <div className="rounded-2xl border border-line/70 p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">This week</p>
          <p className="mt-2 font-display text-3xl font-bold text-accent">
            {stats ? stats.scams_caught_this_week.toLocaleString() : "—"}
          </p>
          <p className="mt-1 text-sm text-muted">scams caught across the community</p>
        </div>

        <div className="rounded-2xl border border-line/70 p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Detection accuracy</p>
          <p className="mt-2 font-display text-3xl font-bold text-accent">
            {stats ? `${stats.accuracy_pct}%` : "—"}
          </p>
          <p className="mt-1 text-sm text-muted">{stats?.community_note ?? "based on community reports"}</p>
        </div>

        <Link
          href="/protection"
          className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
        >
          <p className="font-display text-xl font-bold text-accent">Protection</p>
          <p className="mt-2 text-sm text-muted">Dark web monitoring, plus what&apos;s coming next.</p>
        </Link>
      </div>

      <div className="mt-10 flex flex-wrap gap-6">
        <Link href="/account" className="text-sm font-semibold text-accent">
          Manage account & billing →
        </Link>
        <Link href="/code-word-check" className="text-sm font-semibold text-accent">
          Family code word check →
        </Link>
      </div>
    </div>
  );
}
