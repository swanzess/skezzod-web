"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToolkit } from "@/context/ToolkitContext";
import { ToolkitLanguage } from "@/lib/api";

const LANGUAGES: { value: ToolkitLanguage; label: string; sample: string }[] = [
  { value: "en", label: "English", sample: "Before you respond, verify the message through an official channel." },
  { value: "es", label: "Español", sample: "Antes de responder, verifica el mensaje por un canal oficial." },
  { value: "fr", label: "Français", sample: "Avant de répondre, vérifiez le message par un canal officiel." },
];

export default function LanguagePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { prefs, update } = useToolkit();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  async function choose(value: ToolkitLanguage) {
    setBusy(true);
    setError(null);
    try {
      await update({ language: value });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that.");
    } finally {
      setBusy(false);
    }
  }

  const current = LANGUAGES.find((l) => l.value === prefs.language) ?? LANGUAGES[0];

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Language preferences</h1>
      <p className="mt-2 text-sm text-muted">
        Only English, Spanish, and French have real translated safety guidance right now — this picks between
        those three, not a placeholder list.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <button
            key={l.value}
            onClick={() => choose(l.value)}
            disabled={busy}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition disabled:opacity-50 ${
              prefs.language === l.value ? "bg-accent text-bg" : "bg-soft/30 text-ink/70 hover:bg-soft/50"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      <div className="mt-8 rounded-2xl border border-dashed border-line p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Sample, in {current.label}</p>
        <p className="mt-2 text-sm italic text-ink/80">{current.sample}</p>
        <p className="mt-3 text-xs text-muted">
          This saves your preference, but the rest of today&apos;s app content (Check results, Learn lessons,
          alerts) is still shown in English regardless of this setting — full in-app translation hasn&apos;t
          shipped yet.
        </p>
      </div>
    </div>
  );
}
