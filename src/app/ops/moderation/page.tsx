"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  OpsApiError,
  OpsAuditLogEntry,
  OpsModerationQueueItem,
  approveReport,
  listModerationQueue,
  moderationAuditLog,
  rejectReport,
} from "@/lib/opsApi";
import { getOpsToken } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

function label(s: string): string {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function ModerationDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [items, setItems] = useState<OpsModerationQueueItem[]>([]);
  const [auditLog, setAuditLog] = useState<OpsAuditLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [queue, log] = await Promise.all([listModerationQueue(), moderationAuditLog()]);
      setItems(queue);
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

  async function onApprove(item: OpsModerationQueueItem) {
    if (!window.confirm("Approve and publish this report? It will become visible on the public reports feed.")) return;
    setBusyId(item.report_id);
    setError(null);
    try {
      await approveReport(item.report_id);
      setItems((prev) => prev.filter((i) => i.report_id !== item.report_id));
      const log = await moderationAuditLog();
      setAuditLog(log);
    } catch (err) {
      setError(err instanceof OpsApiError ? err.message : "Couldn't approve this report.");
    } finally {
      setBusyId(null);
    }
  }

  async function onReject(item: OpsModerationQueueItem) {
    if (!window.confirm("Reject this report? It will never be published.")) return;
    setBusyId(item.report_id);
    setError(null);
    try {
      await rejectReport(item.report_id);
      setItems((prev) => prev.filter((i) => i.report_id !== item.report_id));
      const log = await moderationAuditLog();
      setAuditLog(log);
    } catch (err) {
      setError(err instanceof OpsApiError ? err.message : "Couldn't reject this report.");
    } finally {
      setBusyId(null);
    }
  }

  if (!checked) {
    return <div className="mx-auto flex min-h-[40vh] max-w-5xl items-center px-5 text-sm text-muted">Checking your session…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <Link href="/ops" className="text-xs font-bold text-muted hover:text-accent">← Operations Center</Link>
      <PageHeading
        eyebrow="Operations Center / Workspace 9"
        title="Moderation"
        description="Human review for Community Reporting. Every submission lands here and stays here until you approve (publish) or reject it — nothing auto-publishes. Every action is audit-logged."
      />

      {error && (
        <div className="mb-5 rounded-xl border border-danger/40 bg-danger/10 p-4 text-sm font-semibold text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <div className="space-y-3">
          {items.length === 0 && <p className="text-sm text-muted">Nothing waiting for review.</p>}
          {items.map((item) => (
            <div key={item.report_id} className="rounded-2xl border border-line/70 bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent">
                      {label(item.matched_category)}
                    </span>
                    {item.corroboration_count > 0 && (
                      <span className="rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-bold text-muted">
                        {item.corroboration_count} similar report{item.corroboration_count === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-ink/70">{item.raw_description}</p>
                  {item.pii_findings.length > 0 && (
                    <p className="mt-2 text-xs font-semibold text-muted">
                      PII redacted: {item.pii_findings.map((f) => `${f.kind} ×${f.count}`).join(", ")}
                    </p>
                  )}
                  {item.matched_signals.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                      {item.matched_signals.map((s) => (
                        <span key={s} className="rounded-full bg-soft px-2 py-0.5">{label(s)}</span>
                      ))}
                    </div>
                  )}
                  <p className="mt-2 text-xs text-muted">Submitted {item.created_at}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => onApprove(item)}
                    disabled={busyId === item.report_id}
                    className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => onReject(item)}
                    disabled={busyId === item.report_id}
                    className="rounded-full border border-danger/40 px-4 py-1.5 text-xs font-bold text-danger hover:bg-danger/10 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
