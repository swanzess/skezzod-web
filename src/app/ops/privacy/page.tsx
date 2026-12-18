"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  OpsApiError,
  OpsAuditLogEntry,
  OpsPrivacyOverview,
  privacyAuditLog,
  privacyOverview,
} from "@/lib/opsApi";
import { getOpsToken } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

function StatusTile({ label, on, okWhenOn = true }: { label: string; on: boolean; okWhenOn?: boolean }) {
  const good = okWhenOn ? on : !on;
  return (
    <div className="rounded-xl border border-line/70 bg-surface p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-lg font-bold" style={{ color: good ? "#1A7A4A" : "var(--danger)" }}>
        {on ? "Yes" : "No"}
      </p>
    </div>
  );
}

export default function PrivacyDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [overview, setOverview] = useState<OpsPrivacyOverview | null>(null);
  const [auditLog, setAuditLog] = useState<OpsAuditLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, log] = await Promise.all([privacyOverview(), privacyAuditLog()]);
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
        eyebrow="Operations Center / Workspace 5"
        title="Privacy Operations"
        description="Retention, deletion-cascade, and encryption-review posture — hand-authored facts grounded in actual review findings and code, not a live query against any customer-data collection."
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
            <StatusTile label="Deletion cascades to mirrors" on={overview.account_deletion_cascades_to_mirrored_copies} />
            <StatusTile label="Personal vault encrypted at rest" on={overview.personal_vault_encrypted_at_rest} />
            <StatusTile label="Personal vault security reviewed" on={overview.personal_vault_security_reviewed} />
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Open review findings</p>
              <p
                className="mt-1 font-display text-lg font-bold"
                style={{ color: overview.personal_vault_review_open_findings === 0 ? "#1A7A4A" : "var(--danger)" }}
              >
                {overview.personal_vault_review_open_findings}
              </p>
            </div>
            <StatusTile label="Community reporting submission" on={overview.community_reporting_submission_enabled} okWhenOn={false} />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Has a real expiry mechanism</p>
              <ul className="mt-2 space-y-1 text-sm text-ink">
                {overview.infra_level_ttl_collections.map((c) => (
                  <li key={c}>• {c} <span className="text-muted">(infra-level TTL)</span></li>
                ))}
                {overview.application_level_expiry_collections.map((c) => (
                  <li key={c}>• {c} <span className="text-muted">(app-level expiry)</span></li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-line/70 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">No expiry mechanism yet</p>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                {overview.no_ttl_or_expiry_mechanism.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>
          </div>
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
