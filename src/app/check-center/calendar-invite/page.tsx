"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckerResult } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { CheckerResultCard } from "@/components/CheckerResultCard";

export default function CalendarInvitePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [rawIcs, setRawIcs] = useState("");
  const [result, setResult] = useState<CheckerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rawIcs.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.checkCalendarInvite({ raw_ics: rawIcs.trim() });
      setResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="Check Center"
        title="Calendar Invite Checker"
        description="Paste a calendar invite's raw .ics text (your calendar app's \u201cSave as .ics\u201d or \u201cView source\u201d option) for a check of its meeting link and language. We never connect to your real calendar."
      />

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line/70 bg-surface p-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Raw .ics invite text</label>
          <textarea
            value={rawIcs}
            onChange={(e) => setRawIcs(e.target.value)}
            rows={10}
            placeholder={"BEGIN:VEVENT\nSUMMARY: ...\nORGANIZER;CN=...:mailto:...\nDESCRIPTION: ...\nEND:VEVENT"}
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 font-mono text-xs text-ink"
          />
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy || !rawIcs.trim()}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Check this invite"}
        </button>
      </form>

      {result && (
        <div className="mt-6">
          <CheckerResultCard result={result} />
        </div>
      )}
    </div>
  );
}
