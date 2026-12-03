"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToolkit } from "@/context/ToolkitContext";
import { api, AlertItem } from "@/lib/api";

const CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: "delivery_fraud", label: "Delivery/shipping scams" },
  { value: "government_impersonation", label: "Government impersonation" },
  { value: "bank_fraud", label: "Bank fraud" },
  { value: "tech_support", label: "Tech support scams" },
  { value: "romance_scam", label: "Romance scams" },
  { value: "ai_voice_clone", label: "AI voice cloning" },
  { value: "investment_fraud", label: "Investment fraud" },
  { value: "gift_card_scam", label: "Gift card scams" },
];

const SEVERITY_STYLE: Record<AlertItem["severity"], { bg: string; fg: string }> = {
  critical: { bg: "var(--danger-soft)", fg: "var(--danger)" },
  high: { bg: "var(--danger-soft)", fg: "var(--danger)" },
  medium: { bg: "#FFF4E5", fg: "#B45309" },
  low: { bg: "#F1F1F4", fg: "#51525C" },
};

export default function PersonalizedAlertsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { prefs, update } = useToolkit();
  const [alerts, setAlerts] = useState<AlertItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingCategory, setSavingCategory] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    api
      .getAlertFeed(30)
      .then((res) => setAlerts(res.alerts))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load the alert feed."));
  }, []);

  if (loading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const selected = new Set(prefs.alert_categories);
  const filtered = alerts && selected.size > 0 ? alerts.filter((a) => selected.has(a.category)) : alerts;

  async function toggleCategory(value: string) {
    setSavingCategory(value);
    try {
      const next = selected.has(value)
        ? prefs.alert_categories.filter((c) => c !== value)
        : [...prefs.alert_categories, value];
      await update({ alert_categories: next });
    } catch {
      /* optimistic state already rolled back by ToolkitContext.update */
    } finally {
      setSavingCategory(null);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Personalized threat alerts</h1>
      <p className="mt-2 text-sm text-muted">
        The live scam alert feed, filtered to what you pick below. This only changes what&apos;s shown in the
        app — there&apos;s no push notification or email yet, so nothing is sent outside NeriNest.
      </p>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">I want to see alerts about</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((c) => (
            <button
              key={c.value}
              onClick={() => toggleCategory(c.value)}
              disabled={savingCategory === c.value}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                selected.has(c.value) ? "bg-accent text-bg" : "bg-soft/30 text-ink/70 hover:bg-soft/50"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        {selected.size === 0 && <p className="mt-3 text-xs text-muted">Nothing picked yet — showing everything.</p>}
      </div>

      {error && <p className="mt-6 text-sm font-semibold text-danger">{error}</p>}

      <div className="mt-8 flex flex-col gap-4">
        {filtered === null && <p className="text-sm text-muted">Loading alerts…</p>}
        {filtered !== null && filtered.length === 0 && (
          <p className="text-sm text-muted">No current alerts match what you picked.</p>
        )}
        {filtered?.map((a) => (
          <div key={a.alert_id} className="rounded-2xl border border-line/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="rounded-full px-3 py-1 text-xs font-bold uppercase"
                style={{ backgroundColor: SEVERITY_STYLE[a.severity].bg, color: SEVERITY_STYLE[a.severity].fg }}
              >
                {a.severity}
              </span>
              {a.region && <span className="text-xs font-semibold text-muted">{a.region}</span>}
            </div>
            <p className="mt-3 font-display text-lg font-bold text-ink">{a.title}</p>
            <p className="mt-1 text-sm text-ink/75">{a.body}</p>
            {a.report_count > 0 && (
              <p className="mt-2 text-xs text-muted">{a.report_count.toLocaleString()} reports</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
