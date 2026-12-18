"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, RadarResponse } from "@/lib/api";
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

/**
 * Scam Radar (Milestone 2.10) — auth-gated, unlike the rest of the
 * Intelligence tab: personalization needs to know who's asking. Honestly
 * shows a "general feed" banner instead of a fake "personalized" one when
 * the caller has no categorized check-history yet.
 */
export default function ScamRadarPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [data, setData] = useState<RadarResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getScamRadar();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Couldn't load Scam Radar right now.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <PageHeading
        eyebrow="Scam Intelligence"
        title="Scam Radar"
        description="A view of the Intelligence feed built around what you've actually checked."
      />

      {error && <p className="mt-6 text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="mt-6 text-sm text-muted">Loading…</p>}

      {data && (
        <>
          <div className="mt-4 rounded-2xl border border-line bg-surface p-4 text-sm text-ink">
            {data.personalized ? (
              <>
                Personalized to <span className="font-semibold">{data.top_categories.map((c) => CATEGORY_LABELS[c] ?? c).join(", ")}</span> — the kinds of checks you&apos;ve made most.
              </>
            ) : (
              <>General feed — not personalized yet. Check a message on the Check tab to start personalizing this.</>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-4">
            {data.items.map((item) => {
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
                      style={{ color: sev.color, backgroundColor: `color-mix(in srgb, ${sev.color} 12%, transparent)` }}
                    >
                      {sev.label}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-lg font-bold text-ink">{item.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink/75">{item.summary}</p>
                  <p className="mt-4 text-xs text-muted">{CATEGORY_LABELS[item.category] ?? item.category}</p>
                </a>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted">{data.data_note}</p>
        </>
      )}
    </div>
  );
}
