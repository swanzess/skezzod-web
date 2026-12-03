"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, HistoryItem, AlertItem } from "@/lib/api";

function withinLastWeek(iso: string): boolean {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return new Date(iso).getTime() >= weekAgo;
}

export default function WeeklyDigestPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [history, setHistory] = useState<HistoryItem[] | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[] | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.listHistory(100).then((r) => setHistory(r.items)).catch(() => setHistory([]));
    api.getAlertFeed(10).then((r) => setAlerts(r.alerts)).catch(() => setAlerts([]));
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const weekHistory = (history ?? []).filter((h) => withinLastWeek(h.created_at));
  const scamCount = weekHistory.filter((h) => h.verdict === "SCAM" || h.verdict === "HIGH").length;

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Weekly safety digest</h1>
      <p className="mt-2 text-sm text-muted">
        What happened in your last 7 days, viewable any time you want it.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-line/70 p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Checks this week</p>
          <p className="mt-2 font-display text-3xl font-bold text-accent">
            {history === null ? "—" : weekHistory.length}
          </p>
        </div>
        <div className="rounded-2xl border border-line/70 p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Flagged risky</p>
          <p className="mt-2 font-display text-3xl font-bold text-danger">
            {history === null ? "—" : scamCount}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="font-display text-lg font-bold text-accent">Active alerts worth knowing about</p>
        {alerts === null && <p className="mt-2 text-sm text-muted">Loading…</p>}
        {alerts !== null && alerts.length === 0 && <p className="mt-2 text-sm text-muted">Nothing new this week.</p>}
        <div className="mt-3 flex flex-col gap-2">
          {alerts?.slice(0, 3).map((a) => (
            <p key={a.alert_id} className="text-sm text-ink/80">
              • {a.title}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-dashed border-line p-6">
        <div>
          <p className="text-sm font-semibold text-ink">Email me this digest weekly</p>
          <p className="mt-0.5 text-xs text-muted">
            No email delivery is set up yet, so this preference doesn&apos;t send anything — the digest only
            appears here, on this page, whenever you open it.
          </p>
        </div>
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="relative h-8 w-14 shrink-0 cursor-not-allowed rounded-full bg-line opacity-60"
        >
          <span className="absolute left-1 top-1 h-6 w-6 rounded-full bg-surface shadow" />
        </button>
      </div>

      <Link href="/history" className="mt-6 inline-block text-sm font-semibold text-accent">
        View full check history →
      </Link>
    </div>
  );
}
