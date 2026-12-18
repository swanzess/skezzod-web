"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  OpsAccessAdmin,
  OpsApiError,
  OpsAuditLogEntry,
  OpsVendorEntry,
  accessVendorAuditLog,
  listOpsAdmins,
  listVendorEntries,
} from "@/lib/opsApi";
import { getOpsToken } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

export default function AccessVendorDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [admins, setAdmins] = useState<OpsAccessAdmin[]>([]);
  const [vendors, setVendors] = useState<OpsVendorEntry[]>([]);
  const [auditLog, setAuditLog] = useState<OpsAuditLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [a, v, log] = await Promise.all([listOpsAdmins(), listVendorEntries(), accessVendorAuditLog()]);
      setAdmins(a);
      setVendors(v);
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
        eyebrow="Operations Center / Workspace 4"
        title="Access & Vendor Management"
        description="Who has Operations Center access, and the vendor-evaluation matrix as live data. Read-only — granting access and activating a vendor both still happen outside this page."
      />

      {error && (
        <div className="mb-5 rounded-xl border border-danger/40 bg-danger/10 p-4 text-sm font-semibold text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <>
          <section>
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Admin roster</p>
            <div className="mt-3 space-y-2">
              {admins.length === 0 && <p className="text-sm text-muted">No admins found.</p>}
              {admins.map((a) => (
                <div key={a.uid} className="flex flex-wrap items-center gap-3 rounded-xl bg-soft px-4 py-2.5 text-xs">
                  <span className="font-bold text-ink">{a.uid}</span>
                  <span className="rounded-full bg-bg px-2 py-0.5 font-bold text-muted">{a.role}</span>
                  <span className="ml-auto flex flex-wrap gap-1">
                    {a.workspaces.map((w) => (
                      <span key={w} className="rounded-full bg-bg px-2 py-0.5 text-muted">{w}</span>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Vendor evaluation matrix</p>
            <div className="mt-3 space-y-3">
              {vendors.map((v) => (
                <div key={v.capability} className="rounded-xl border border-line/70 bg-surface p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display text-base font-bold text-ink">{v.capability}</p>
                    <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-bold text-muted">{v.status}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted"><span className="font-bold text-ink">Internally buildable:</span> {v.internally_buildable_slice}</p>
                  <p className="mt-1 text-xs text-muted"><span className="font-bold text-ink">Vendor-dependent:</span> {v.vendor_dependent_slice}</p>
                  <p className="mt-1 text-xs text-muted"><span className="font-bold text-ink">Recommended:</span> {v.recommended_vendor}</p>
                </div>
              ))}
            </div>
          </section>
        </>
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
