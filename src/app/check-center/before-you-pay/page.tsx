"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckerResult } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { CheckerResultCard } from "@/components/CheckerResultCard";

export default function BeforeYouPayPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [payeeName, setPayeeName] = useState("");
  const [payeeContact, setPayeeContact] = useState("");
  const [method, setMethod] = useState("");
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
    if (!payeeName.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.checkBeforeYouPay({
        payee_name: payeeName.trim(),
        payee_contact: payeeContact.trim() || undefined,
        payment_method: method.trim() || undefined,
        context: context.trim() || undefined,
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
        title="Before You Pay"
        description="About to send money to someone? Check the request before the payment goes through, not after."
      />

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line/70 bg-surface p-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Who you&apos;re paying</label>
          <input
            value={payeeName}
            onChange={(e) => setPayeeName(e.target.value)}
            placeholder="e.g. IRS Collections, my landlord"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">How you&apos;re asked to pay (optional)</label>
          <input
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            placeholder="e.g. gift cards, wire transfer, Zelle, credit card"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Payment link or contact (optional)</label>
          <input
            value={payeeContact}
            onChange={(e) => setPayeeContact(e.target.value)}
            placeholder="invoice link, email, or phone number given to you"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">What&apos;s going on (optional)</label>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={3}
            placeholder="Describe the request in your own words"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy || !payeeName.trim()}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Check this payment"}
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
