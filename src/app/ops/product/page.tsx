"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  OpsApiError,
  OpsAuditLogEntry,
  OpsProductOverview,
  productAuditLog,
  productOverview,
} from "@/lib/opsApi";
import { getOpsToken } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

export default function ProductDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [overview, setOverview] = useState<OpsProductOverview | null>(null);
  const [auditLog, setAuditLog] = useState<OpsAuditLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, log] = await Promise.all([productOverview(), productAuditLog()]);
      setOverview(ov);
      setAuditLog(log);
    } catch (err) {
      setError(err instanceof OpsApiError ? err.message : "Something went wrong loading this workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getOpsToken().then((token) => {
      if (!active) return;
      if (!token) {
        router.replace("/ops/signin");
        return;
      }
      setChecked(true);
      load();
    });
    return () => {
      active = false;
    };
  }, [router, load]);

  if (!checked) {
    return <div className="mx-auto flex min-h-[40vh] max-w-5xl items-center px-5 text-sm text-muted">Checking your session…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <Link href="/ops" className="text-xs font-bold text-muted hover:text-accent">← Operations Center</Link>
      <PageHeading
        eyebrow="Operations Center / Workspace 6"
        title="Product & Platform Management"
        description="Feature-flag and entitlement visibility — read-only. Flipping a flag, especially Community Reporting's public activation, stays a decision made outside this page."
      />

      {error && (
        <div className="mb-5 rounded-xl border border-danger/40 bg-danger/10 p-4 text-sm font-semibold text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : overview ? (
        <>
          <section>
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Feature flags</p>
            <div className="mt-3 space-y-2">
              {overview.feature_flags.map((f) => (
                <div key={f.name} className="rounded-xl border border-line/70 bg-surface p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold text-ink">{f.name}</p>
                    <span
                      className="rounded-full px-2 py-0.5 text-xs font-bold"
                      style={{
                        background: f.enabled ? "rgba(26,122,74,0.12)" : "var(--soft)",
                        color: f.enabled ? "#1A7A4A" : "var(--muted)",
                      }}
                    >
                      {f.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{f.note}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Free checks/day</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{overview.free_daily_checks}</p>
            </div>
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Paid cap/day</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{overview.paid_daily_cap}</p>
            </div>
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Rate limit — free</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{overview.rate_limit_free}/day</p>
            </div>
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Rate limit — paid</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{overview.rate_limit_paid}/day</p>
            </div>
          </section>
        </>
      ) : null}

      <div className="mt-10">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">This workspace&apos;s recent admin actions</p>
        <div className="mt-3 space-y-2">
          {auditLog.length === 0 && <p className="text-sm text-muted">No audit entries yet.</p>}
          {auditLog.map((entry, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3 rounded-xl bg-soft px-4 py-2.5 text-xs">
              <span className={`font-bold ${entry.success ? "text-ink" : "text-danger"}`}>{entry.action}</span>
              <span className="text-muted">{entry.detail}</span>
              <span className="ml-auto text-muted">{entry.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
