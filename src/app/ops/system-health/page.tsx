"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  migrateVaultEncryption,
  OpsApiError,
  OpsAuditLogEntry,
  OpsSystemHealthOverview,
  OpsVaultEncryptionMigrationResult,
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
  const [migrating, setMigrating] = useState(false);
  const [migrationResult, setMigrationResult] = useState<OpsVaultEncryptionMigrationResult | null>(null);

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

  const onMigrate = async () => {
    if (
      !window.confirm(
        "Run the vault/2FA/incidents encryption migration? This re-encrypts every not-yet-migrated item onto the new per-user key — safe to run more than once (already-migrated items are skipped), but it walks every user's data, so don't run it casually.",
      )
    ) {
      return;
    }
    setMigrating(true);
    setError(null);
    setMigrationResult(null);
    try {
      const result = await migrateVaultEncryption();
      setMigrationResult(result);
      await load();
    } catch (err) {
      setError(err instanceof OpsApiError ? err.message : "The migration didn't complete — see the audit log above for details.");
    } finally {
      setMigrating(false);
    }
  };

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

      <div className="mt-10 rounded-xl border border-line/70 bg-surface p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Vault encryption migration</p>
        <p className="mt-1 text-sm text-muted">
          Re-encrypts vault items, 2FA seeds, and incident data still on the legacy shared key onto each
          user&apos;s own KMS-wrapped key. Safe to run more than once — anything already migrated is skipped.
        </p>
        <button
          type="button"
          onClick={onMigrate}
          disabled={migrating}
          className="mt-3 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
        >
          {migrating ? "Running…" : "Run migration"}
        </button>

        {migrationResult && (
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-muted">Users scanned</p>
              <p className="font-display text-base font-bold text-ink">{migrationResult.users_scanned}</p>
            </div>
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-muted">2FA seeds migrated</p>
              <p className="font-display text-base font-bold text-ink">{migrationResult.twofa_seeds_migrated}</p>
            </div>
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-muted">Vault entries migrated</p>
              <p className="font-display text-base font-bold text-ink">{migrationResult.vault_entries_migrated}</p>
            </div>
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-muted">Incident summaries migrated</p>
              <p className="font-display text-base font-bold text-ink">{migrationResult.incident_summaries_migrated}</p>
            </div>
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-muted">Incident events migrated</p>
              <p className="font-display text-base font-bold text-ink">{migrationResult.incident_events_migrated}</p>
            </div>
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-muted">Incident evidence migrated</p>
              <p className="font-display text-base font-bold text-ink">{migrationResult.incident_evidence_migrated}</p>
            </div>
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-muted">Already migrated (skipped)</p>
              <p className="font-display text-base font-bold text-ink">{migrationResult.already_migrated_skipped}</p>
            </div>
            <div className="rounded-lg bg-soft px-3 py-2">
              <p className="text-muted">Unreadable (needs a look)</p>
              <p className="font-display text-base font-bold" style={{ color: migrationResult.unreadable_legacy_values.length ? "var(--danger)" : undefined }}>
                {migrationResult.unreadable_legacy_values.length}
              </p>
            </div>
          </div>
        )}
        {migrationResult && migrationResult.unreadable_legacy_values.length > 0 && (
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-danger">
            {migrationResult.unreadable_legacy_values.map((id) => (
              <li key={id}>{id}</li>
            ))}
          </ul>
        )}
      </div>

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
