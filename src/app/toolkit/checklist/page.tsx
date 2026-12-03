"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToolkit } from "@/context/ToolkitContext";

const ITEMS: { key: string; label: string; blurb: string }[] = [
  { key: "unique_passwords", label: "Use a unique password for every important account", blurb: "So one leaked password can't unlock the rest." },
  { key: "enable_mfa", label: "Turn on two-factor authentication", blurb: "Email, bank, and social accounts especially. NeriNest's own is under Account." },
  { key: "verify_before_paying", label: "Verify unexpected payment requests by a second channel", blurb: "Call back on a number you look up yourself, don't trust the one you were given." },
  { key: "family_phrase_set", label: "Set a family safety phrase", blurb: "So you can confirm it's really family on an urgent call." },
  { key: "lock_down_social", label: "Review your social media privacy settings", blurb: "Limit what strangers (and scammers researching you) can see." },
  { key: "freeze_credit", label: "Consider a credit freeze", blurb: "Makes it harder for someone to open new accounts in your name." },
];

export default function SafetyChecklistPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { prefs, update } = useToolkit();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const checked = prefs.safety_checklist;
  const doneCount = ITEMS.filter((i) => checked[i.key]).length;

  async function toggle(key: string) {
    setBusyKey(key);
    setError(null);
    try {
      await update({ safety_checklist: { [key]: !checked[key] } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that.");
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Personal safety checklist</h1>
      <p className="mt-2 text-sm text-muted">
        {doneCount} of {ITEMS.length} done. Check off what you&apos;ve handled — it&apos;s saved to your account.
      </p>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      <div className="mt-6 flex flex-col divide-y divide-line/50 rounded-2xl border border-line/70">
        {ITEMS.map((item) => (
          <label key={item.key} className="flex cursor-pointer items-start gap-4 p-5">
            <input
              type="checkbox"
              checked={!!checked[item.key]}
              disabled={busyKey === item.key}
              onChange={() => toggle(item.key)}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
            />
            <div>
              <p className={`text-sm font-semibold ${checked[item.key] ? "text-muted line-through" : "text-ink"}`}>
                {item.label}
              </p>
              <p className="mt-0.5 text-xs text-muted">{item.blurb}</p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
