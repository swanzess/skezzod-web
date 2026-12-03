"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, BreachCheckResponse } from "@/lib/api";
import { sha1Hex } from "@/lib/hash";
import { PageHeading } from "@/components/PageHeading";

/**
 * Breach Watch (item F) — a dedicated detail page for the email breach
 * check the Protection page already triggers, but only ever showed as a
 * bare exposure count. This page shows the full BreachCheckResponse the
 * backend already returns: which breaches, what data types, the plain-
 * English scam-risk explanation, and the recommended actions — none of
 * which the Protection dashboard card had room for.
 *
 * Reuses the exact k-anonymity flow already established on /protection:
 * only a SHA-1 hash of the signed-in email is sent, never the email
 * itself (see app/core/breach.py's docstring for the server-side half).
 */
export default function BreachWatchPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [result, setResult] = useState<BreachCheckResponse | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/signin");
  }, [authLoading, user, router]);

  async function runCheck() {
    if (!user?.email || checking) return;
    setChecking(true);
    setError(null);
    try {
      const hash = await sha1Hex(user.email.trim().toLowerCase());
      const resp = await api.checkEmailBreach(hash);
      setResult(resp);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't run the check right now. Please try again."
      );
    } finally {
      setChecking(false);
    }
  }

  if (authLoading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / next generation"
        title="Breach Watch"
        description="Check whether your sign-in email has turned up in a known data breach, and what to do about it if it has."
      />

      <button
        onClick={runCheck}
        disabled={checking}
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {checking ? "Checking…" : result ? "Check again" : "Check my email"}
      </button>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      {result && !error && (
        <div className="mt-6 flex flex-col gap-4">
          <div
            className={
              "rounded-2xl border p-4 " +
              (result.breached ? "border-danger/40 bg-danger-soft" : "border-line/70 bg-soft")
            }
          >
            <p className="font-display text-lg font-bold text-ink">
              {result.breached
                ? `Found in ${result.breach_count} known breach${result.breach_count === 1 ? "" : "es"}`
                : "No known breaches found"}
            </p>
            {result.scam_risk_increase && (
              <p className="mt-2 text-sm text-ink/80">{result.scam_risk_increase}</p>
            )}
          </div>

          {result.breaches.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Breaches found</p>
              <div className="mt-2 flex flex-col gap-2">
                {result.breaches.map((b) => (
                  <div key={b.name} className="rounded-xl border border-line/70 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-ink">{b.name}</p>
                      <p className="text-xs text-muted">{b.breach_date}</p>
                    </div>
                    {b.data_types.length > 0 && (
                      <p className="mt-1 text-xs text-muted">{b.data_types.join(", ")}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.recommended_actions.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">What to do</p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {result.recommended_actions.map((a) => (
                  <li key={a} className="text-sm text-ink/80">
                    • {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 rounded-2xl bg-soft p-4 text-sm leading-relaxed text-ink">
        We never send your actual email address anywhere — only a one-way hash, and only the first
        few characters of that hash ever reach Have I Been Pwned.
      </div>
    </div>
  );
}
