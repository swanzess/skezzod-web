"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckerResult } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { CheckerResultCard } from "@/components/CheckerResultCard";

export default function QrGuardianPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [decoded, setDecoded] = useState("");
  const [context, setContext] = useState("");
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
    if (!decoded.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.checkQrGuardian({
        decoded_content: decoded.trim(),
        source_context: context.trim() || undefined,
      });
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
        title="QR Code Guardian"
        description="Most phone cameras show you a QR code's destination before you open it — paste what it showed you here, with where you found the code, for a closer look."
      />

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line/70 bg-surface p-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">What the code decoded to</label>
          <textarea
            value={decoded}
            onChange={(e) => setDecoded(e.target.value)}
            rows={3}
            placeholder="e.g. https://example.com/pay?id=123"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Where you found it (optional)</label>
          <input
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g. sticker on a parking meter"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy || !decoded.trim()}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Check this code"}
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
