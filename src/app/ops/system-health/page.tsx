"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  OpsApiError,
  OpsAuditLogEntry,
  OpsSystemHealthOverview,
  systemHealthAuditLog,
  systemHealthOverview,
} from "@/lib/opsApi";
import { getOpsToken } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

function StatusTile({ label, on, okWhenOn = true }: { label: string; on: boolean; okWhenOn?: boolean }) {
  const good = okWhenOn ? on : !on;
  return (
    <div className="rounded-xl border border-line/70 bg-surface p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-lg font-bold" style={{ color: good ? "#1A7A4A" : "var(--danger)" }}>
        {on ? "Enabled" : "Disabled"}
      </p>
    </div>
  );
}

export default function SystemHealthDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [overview, setOverview] = useState<OpsSystemHealthOverview | null>(null);
  const [auditLog, setAuditLog] = useState<OpsAuditLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, log] = await Promise.all([systemHealthOverview(), systemHealthAuditLog()]);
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
        eyebrow="Operations Center / Workspace 3"
        title="System Health & Security"
        description="Non-secret configuration state, and the one cross-workspace view: every admin's actions across the whole Operations Center, not just this workspace's own."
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line/70 bg-surface p-4 sm:col-span-1">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Environment</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{overview.app_env}</p>
            </div>
            <StatusTile label="Production" on={overview.is_production} />
            <StatusTile label="Auth required" on={overview.require_auth_enabled} />
            <StatusTile label="App Check enforcing" on={overview.app_check_enforcing} />
            <StatusTile label="Community reporting" on={overview.community_reporting_enabled} />
            <StatusTile label="Stripe configured" on={overview.stripe_configured} />
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Rate limit — free</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{overview.rate_limit_free}/day</p>
            </div>
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Rate limit — paid</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{overview.rate_limit_paid}/day</p>
            </div>
          </div>
        </>
      ) : null}

      <div className="mt-10">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">All Operations Center admin actions (cross-workspace)</p>
        <div className="mt-3 space-y-2">
          {auditLog.length === 0 && <p className="text-sm text-muted">No audit entries yet.</p>}
          {auditLog.map((entry, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3 rounded-xl bg-soft px-4 py-2.5 text-xs">
              <span className="rounded-full bg-bg px-2 py-0.5 font-bold text-muted">{entry.workspace}</span>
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
