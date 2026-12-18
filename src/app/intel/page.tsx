"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { api, StatsResponse, TrendItem } from "@/lib/api";

const CATEGORY_LABELS: Record<string, string> = {
  delivery_fraud: "Package Delivery Fraud",
  government_impersonation: "Gov. Impersonation",
  bank_fraud: "Bank / Credit Card Fraud",
  tech_support: "Tech Support Scam",
  phishing: "Phishing / Credential Theft",
  investment_fraud: "Crypto / Investment Fraud",
  romance_scam: "Romance Scam",
  gift_card_scam: "Gift Card Scam",
  job_scam: "Job / Work-from-Home Scam",
  social_media_scam: "Social Media Scam",
  prize_lottery: "Prize / Lottery Scam",
  impersonation: "Person Impersonation",
  unknown: "Other",
};

const FALLBACK_TRENDS: TrendItem[] = [
  { category: "delivery_fraud", count: 0, pct: 34 },
  { category: "government_impersonation", count: 0, pct: 22 },
  { category: "bank_fraud", count: 0, pct: 18 },
  { category: "tech_support", count: 0, pct: 12 },
  { category: "phishing", count: 0, pct: 8 },
];

export default function IntelPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [dataNote, setDataNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [t, s] = await Promise.all([api.getTrends(), api.getStats()]);
        if (cancelled) return;
        setTrends(t.week_trends.length > 0 ? t.week_trends : FALLBACK_TRENDS);
        setDataNote(t.data_note || null);
        setStats(s);
      } catch {
        if (!cancelled) setTrends(FALLBACK_TRENDS);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">Scam Intelligence</h1>
      <p className="mt-2 text-sm text-muted">Live threat data from the NeriNest community.</p>

      <PageHero
        src="/brand/family-intel-hero.jpg"
        alt="An extended family gathered together, protected by a glowing shield"
        eyebrow="Live threat data"
        heading="See what's trending before it reaches your family."
      />

      {loading ? (
        <p className="mt-10 text-sm text-muted">Loading…</p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-line/70 p-6">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">This week</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink">
                {stats ? stats.scams_caught_this_week.toLocaleString() : "—"}
              </p>
              <p className="mt-1 text-sm text-muted">scams caught across the community</p>
            </div>
            <div className="rounded-2xl border border-line/70 p-6">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Detection accuracy</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink">
                {stats ? `${stats.accuracy_pct}%` : "—"}
              </p>
              <p className="mt-1 text-sm text-muted">{stats?.community_note ?? "based on community reports"}</p>
            </div>
            <div className="rounded-2xl border border-line/70 p-6">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Checks run</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink">
                {stats ? stats.total_decodes_this_week.toLocaleString() : "—"}
              </p>
              <p className="mt-1 text-sm text-muted">this week, all categories</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-line/70 p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Top scam types this week</p>
            <div className="mt-4 flex flex-col gap-3">
              {trends.map((trend, i) => (
                <div key={trend.category} className="flex items-center gap-3">
                  <span className="w-5 shrink-0 text-xs font-bold text-muted">#{i + 1}</span>
                  <span className="w-40 shrink-0 truncate text-sm text-ink" title={CATEGORY_LABELS[trend.category] ?? trend.category}>
                    {CATEGORY_LABELS[trend.category] ?? trend.category}
                  </span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-soft">
                    <span
                      className="block h-full rounded-full bg-accent"
                      style={{ width: `${Math.max(4, trend.pct)}%` }}
                    />
                  </span>
                  <span className="w-10 shrink-0 text-right text-xs font-semibold text-muted">
                    {trend.pct}%
                  </span>
                </div>
              ))}
            </div>
            {dataNote && <p className="mt-5 text-xs text-muted">{dataNote}</p>}
          </div>

          <div className="mt-6 flex flex-wrap gap-4">
            <Link href="/intel/radar" className="text-sm font-semibold text-accent hover:underline">
              Scam Radar (for you) →
            </Link>
            <Link href="/intel/campaigns" className="text-sm font-semibold text-accent hover:underline">
              Trending campaigns →
            </Link>
            <Link href="/intel/sources" className="text-sm font-semibold text-accent hover:underline">
              See our sources →
            </Link>
            <Link href="/intel/engine-status" className="text-sm font-semibold text-accent hover:underline">
              Engine status →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
