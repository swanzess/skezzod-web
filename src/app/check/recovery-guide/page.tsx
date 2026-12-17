"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError, RecoveryGuide } from "@/lib/api";

const URGENCY_STYLE: Record<string, { label: string; color: string }> = {
  immediate: { label: "Do this now", color: "var(--danger)" },
  today: { label: "Today", color: "#B45309" },
  this_week: { label: "This week", color: "var(--accent)" },
  normal: { label: "When you can", color: "var(--muted)" },
};

// Milestone 2.4 — a manual category picker, so a person who knows what
// happened to them (not just someone arriving from a decode result) can
// reach a guide directly. Mirrors the mobile app's ToolkitRecoveryPickerScreen
// category list exactly (same curated subset of ScamCategoryEnum, same
// labels/icons), plus the new Account takeover category added this
// milestone — each platform owns its own copy of this list, same as
// URGENCY_STYLE above.
const CATEGORIES: { value: string; label: string; icon: string }[] = [
  { value: "account_takeover", label: "Account takeover", icon: "🔐" },
  { value: "delivery_fraud", label: "Delivery fraud", icon: "📦" },
  { value: "bank_fraud", label: "Bank fraud", icon: "🏦" },
  { value: "government_impersonation", label: "Government impersonation", icon: "🏛️" },
  { value: "tech_support", label: "Tech support scam", icon: "💻" },
  { value: "romance_scam", label: "Romance scam", icon: "💔" },
  { value: "gift_card_scam", label: "Gift card scam", icon: "🎁" },
  { value: "investment_fraud", label: "Investment fraud", icon: "📉" },
  { value: "phishing", label: "Phishing", icon: "🎣" },
  { value: "job_scam", label: "Job scam", icon: "💼" },
  { value: "subscription_trap", label: "Subscription trap", icon: "🔁" },
  { value: "ai_voice_clone", label: "AI voice clone", icon: "🗣️" },
  { value: "social_media_scam", label: "Social media scam", icon: "📱" },
];

function readCategoryFromUrl(): string | null {
  try {
    return new URLSearchParams(window.location.search).get("category");
  } catch {
    return null;
  }
}

export default function RecoveryGuidePage() {
  const router = useRouter();
  const [category, setCategory] = useState<string | null>(null);
  const [guide, setGuide] = useState<RecoveryGuide | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadGuide(cat: string) {
    setLoading(true);
    setError(null);
    try {
      const g = await api.getRecoveryGuide(cat);
      setGuide(g);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load the recovery guide. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function selectCategory(cat: string) {
    setCategory(cat);
    router.replace(`/check/recovery-guide?category=${encodeURIComponent(cat)}`, { scroll: false });
    void loadGuide(cat);
  }

  useEffect(() => {
    const cat = readCategoryFromUrl();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCategory(cat);
    if (!cat) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const g = await api.getRecoveryGuide(cat);
        if (!cancelled) setGuide(g);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Couldn't load the recovery guide. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">🛟 Recovery guide</h1>

      {loading && <p className="mt-8 text-sm text-muted">Loading…</p>}

      {!loading && !category && (
        <>
          <p className="mt-4 text-sm text-muted">
            Pick the closest match — you&apos;ll get a step-by-step recovery plan.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => selectCategory(c.value)}
                className="flex items-center gap-3 rounded-2xl border border-line/70 p-4 text-left transition hover:border-accent hover:bg-soft/50"
              >
                <span className="text-xl">{c.icon}</span>
                <span className="text-sm font-bold text-ink">{c.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {!loading && category && (error || !guide) && (
        <>
          <p className="mt-4 text-sm text-muted">
            {error ?? "We couldn't find a recovery guide to show here."}
          </p>
          <Link href="/check" className="mt-6 inline-block text-sm font-semibold text-accent">
            ← Back to Check it
          </Link>
        </>
      )}

      {!loading && guide && (
        <>
          <p className="mt-2 font-display text-xl font-bold text-ink">{guide.headline}</p>
          <p className="mt-1 text-sm text-muted">
            Estimated recovery time: {guide.estimated_recovery_time}
          </p>

          <div className="mt-6 rounded-2xl bg-danger-soft p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-danger">⚠️ Most important</p>
            <p className="mt-2 text-sm leading-relaxed text-ink">{guide.key_warning}</p>
          </div>

          <p className="mt-8 text-xs font-bold uppercase tracking-wide text-muted">
            What to do, in order
          </p>
          <div className="mt-3 flex flex-col gap-3">
            {guide.steps.map((step, i) => {
              const urgency = URGENCY_STYLE[step.urgency] ?? URGENCY_STYLE.normal;
              return (
                <div key={step.step_number} className="rounded-2xl border border-line/70 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft text-xs font-bold text-accent">
                      {i + 1}
                    </span>
                    <p className="flex-1 text-sm font-bold text-ink">{step.title}</p>
                    <span
                      className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                      style={{
                        color: urgency.color,
                        backgroundColor: `color-mix(in srgb, ${urgency.color} 12%, transparent)`,
                      }}
                    >
                      {urgency.label}
                    </span>
                  </div>
                  <p className="mt-2 ml-9 text-sm leading-relaxed text-ink/75">{step.action}</p>
                  {(step.who_to_contact || step.phone_or_url) && (
                    <p className="mt-1 ml-9 text-sm font-semibold text-accent">
                      {[step.who_to_contact, step.phone_or_url].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {guide.report_to.length > 0 && (
            <>
              <p className="mt-8 text-xs font-bold uppercase tracking-wide text-muted">Report it to</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {guide.report_to.map((org) => (
                  <span
                    key={org}
                    className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-ink"
                  >
                    {org}
                  </span>
                ))}
              </div>
            </>
          )}

          <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2">
            <button
              onClick={() => {
                setGuide(null);
                setError(null);
                setCategory(null);
                router.replace("/check/recovery-guide", { scroll: false });
              }}
              className="text-sm font-semibold text-accent"
            >
              ← Pick a different situation
            </button>
            <Link href="/check" className="text-sm font-semibold text-accent">
              ← Check something else
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
