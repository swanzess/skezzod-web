"use client";

import { useEffect, useState } from "react";
import { api, ApiError, CampaignsResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

const CATEGORY_LABELS: Record<string, string> = {
  delivery_fraud: "Package Delivery",
  government_impersonation: "Gov. Impersonation",
  bank_fraud: "Bank / Card Fraud",
  tech_support: "Tech Support",
  phishing: "Phishing",
  investment_fraud: "Crypto / Investment",
  romance_scam: "Romance Scam",
  gift_card_scam: "Gift Card Scam",
  job_scam: "Job Scam",
  social_media_scam: "Social Media",
  prize_lottery: "Prize / Lottery",
  impersonation: "Impersonation",
  unknown: "General",
};

const SEVERITY_STYLE: Record<string, { label: string; color: string }> = {
  critical: { label: "Critical", color: "var(--danger)" },
  high: { label: "High", color: "#B45309" },
  medium: { label: "Medium", color: "var(--accent)" },
  low: { label: "Low", color: "var(--muted)" },
};

function formatWindow(start?: string | null, end?: string | null): string {
  if (!start || !end) return "";
  const s = new Date(start);
  const e = new Date(end);
  const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return s.toDateString() === e.toDateString() ? fmt(s) : `${fmt(s)} – ${fmt(e)}`;
}

/**
 * Scam Campaign Tracker (Milestone 2.12) — public, like the rest of the
 * Intelligence tab (no personalization here, so no auth needed). Each
 * "campaign" is a count and a date window over the same already-sourced
 * articles shown individually on /intel — a pattern, not an accusation.
 * Every underlying item still links back to its own original source.
 */
export default function ScamCampaignsPage() {
  const [data, setData] = useState<CampaignsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getScamCampaigns();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Couldn't load trending campaigns right now.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <PageHeading
        eyebrow="Scam Intelligence"
        title="Trending campaigns"
        description="Categories with an unusually high number of recent reports — a count and links back to the original reporting, not a claim about who's behind them."
      />

      {error && <p className="mt-6 text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="mt-6 text-sm text-muted">Loading…</p>}

      {data && data.campaigns.length === 0 && (
        <p className="mt-6 text-sm text-muted">Nothing is trending right now — no category has had enough recent reports clustered together yet.</p>
      )}

      {data && data.campaigns.length > 0 && (
        <div className="mt-6 flex flex-col gap-5">
          {data.campaigns.map((c) => {
            const sev = SEVERITY_STYLE[c.severity] ?? SEVERITY_STYLE.medium;
            return (
              <div key={c.category} className="rounded-2xl border border-line p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-ink">{CATEGORY_LABELS[c.category] ?? c.label}</h2>
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                      style={{ color: sev.color, backgroundColor: `color-mix(in srgb, ${sev.color} 12%, transparent)` }}
                    >
                      {sev.label}
                    </span>
                    <span className="rounded-full bg-soft px-2.5 py-1 text-[11px] font-bold text-muted">
                      {c.item_count} reports
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-muted">{formatWindow(c.window_start, c.window_end)}</p>
                <div className="mt-3 flex flex-col gap-2">
                  {c.items.map((item) => (
                    <a
                      key={item.id}
                      href={item.url || undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-line/60 p-3 text-sm transition hover:border-accent"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wide text-accent">{item.source}</p>
                      <p className="mt-0.5 font-semibold text-ink">{item.title}</p>
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
          <p className="text-xs text-muted">{data.data_note}</p>
        </div>
      )}
    </div>
  );
}
