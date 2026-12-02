"use client";

import { useEffect, useState } from "react";
import { api, NewsItem } from "@/lib/api";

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

const FILTERS: { id?: string; label: string }[] = [
  { id: undefined, label: "All" },
  { id: "delivery_fraud", label: "Delivery" },
  { id: "bank_fraud", label: "Banking" },
  { id: "tech_support", label: "Tech Support" },
  { id: "investment_fraud", label: "Investment" },
];

function timeAgo(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function BriefingPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [dataNote, setDataNote] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getNews(filter);
        if (cancelled) return;
        setItems(res.items);
        setDataNote(res.data_note);
        setError(false);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filter]);

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">This Week in Scams</h1>
      <p className="mt-2 text-sm text-muted">
        Real stories from reputable fraud-reporting outlets, summarized for you.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              filter === f.id ? "bg-accent text-bg" : "bg-soft/30 text-ink/70 hover:bg-soft/50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <p className="mt-10 text-sm text-muted">Loading…</p>}

      {!loading && error && (
        <p className="mt-10 text-sm text-muted">Couldn&apos;t load this week&apos;s stories. Try again shortly.</p>
      )}

      {!loading && !error && items.length === 0 && (
        <p className="mt-10 text-sm text-muted">
          No stories yet for this filter — check back after today&apos;s digest runs.
        </p>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="mt-8 flex flex-col gap-4">
          {items.map((item) => {
            const sev = SEVERITY_STYLE[item.severity] ?? SEVERITY_STYLE.medium;
            return (
              <a
                key={item.id}
                href={item.url || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wide text-accent">{item.source}</p>
                  <span
                    className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                    style={{
                      color: sev.color,
                      backgroundColor: `color-mix(in srgb, ${sev.color} 12%, transparent)`,
                    }}
                  >
                    {sev.label}
                  </span>
                </div>
                <p className="mt-2 font-display text-lg font-bold text-ink">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink/75">{item.summary}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted">
                  <span>{CATEGORY_LABELS[item.category] ?? item.category}</span>
                  <span>
                    {[timeAgo(item.published_at), item.url ? "Read full story →" : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
              </a>
            );
          })}
          {dataNote && <p className="mt-2 text-center text-xs text-muted">{dataNote}</p>}
        </div>
      )}
    </div>
  );
}
