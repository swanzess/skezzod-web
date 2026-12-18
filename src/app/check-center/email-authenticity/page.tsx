"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckerResult } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { CheckerResultCard } from "@/components/CheckerResultCard";

export default function EmailAuthenticityPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [rawHeaders, setRawHeaders] = useState("");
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
    if (!rawHeaders.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.checkEmailAuthenticity({ raw_headers: rawHeaders.trim() });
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
        title="Email Authenticity"
        description="Paste an email's raw headers (your mail app's \u201cshow original\u201d or \u201cview source\u201d option) for an SPF/DKIM/DMARC and sender-consistency read. We never read the email's actual message content — only the headers."
      />

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line/70 bg-surface p-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Raw email headers</label>
          <textarea
            value={rawHeaders}
            onChange={(e) => setRawHeaders(e.target.value)}
            rows={10}
            placeholder="From: ...&#10;Reply-To: ...&#10;Authentication-Results: ..."
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 font-mono text-xs text-ink"
          />
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy || !rawHeaders.trim()}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Check these headers"}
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
