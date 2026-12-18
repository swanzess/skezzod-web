"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  editThreatIntelItem,
  listThreatIntelItems,
  OpsApiError,
  OpsAuditLogEntry,
  OpsThreatIntelItem,
  retractThreatIntelItem,
  threatIntelAuditLog,
} from "@/lib/opsApi";
import { getOpsToken } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

const CATEGORIES = [
  "delivery_fraud", "government_impersonation", "bank_fraud", "tech_support", "romance_scam",
  "prize_lottery", "job_scam", "phishing", "investment_fraud", "social_media_scam",
  "gift_card_scam", "impersonation", "spam", "subscription_trap", "synthetic_identity",
  "ai_voice_clone", "multi_channel_scam", "real_estate_wire_fraud", "bec", "sextortion",
  "dark_pattern", "account_takeover", "unknown",
];
const SEVERITIES = ["low", "medium", "high", "critical"];

function label(s: string): string {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const SEVERITY_COLOR: Record<string, string> = {
  low: "#1A7A4A",
  medium: "#B45309",
  high: "var(--danger)",
  critical: "var(--danger)",
};

function EditRow({ item, onSaved, onCancel }: { item: OpsThreatIntelItem; onSaved: (i: OpsThreatIntelItem) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(item.title);
  const [summary, setSummary] = useState(item.summary);
  const [category, setCategory] = useState(item.category);
  const [severity, setSeverity] = useState(item.severity);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const updated = await editThreatIntelItem(item.id, { title, summary, category, severity });
      onSaved(updated);
    } catch (err) {
      setError(err instanceof OpsApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl bg-soft p-4">
      <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-line/70 bg-bg p-2 text-sm text-ink" />
      <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} className="w-full rounded-lg border border-line/70 bg-bg p-2 text-sm text-ink" />
      <div className="flex flex-wrap gap-3">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-line/70 bg-bg p-2 text-sm text-ink">
          {CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
        </select>
        <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="rounded-lg border border-line/70 bg-bg p-2 text-sm text-ink">
          {SEVERITIES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      </div>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <div className="flex gap-2">
        <button onClick={save} disabled={busy} className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50">
          {busy ? "Saving…" : "Save"}
        </button>
        <button onClick={onCancel} disabled={busy} className="rounded-full border border-line px-4 py-1.5 text-xs font-bold text-muted">
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function ThreatIntelDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [items, setItems] = useState<OpsThreatIntelItem[]>([]);
  const [auditLog, setAuditLog] = useState<OpsAuditLogEntry[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [itemList, log] = await Promise.all([listThreatIntelItems(), threatIntelAuditLog()]);
      setItems(itemList);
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

  async function onRetract(item: OpsThreatIntelItem) {
    if (!window.confirm(`Retract "${item.title}" from the public feed?`)) return;
    try {
      const updated = await retractThreatIntelItem(item.id);
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    } catch (err) {
      setError(err instanceof OpsApiError ? err.message : "Couldn't retract this item.");
    }
  }

  if (!checked) {
    return <div className="mx-auto flex min-h-[40vh] max-w-5xl items-center px-5 text-sm text-muted">Checking your session…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <Link href="/ops" className="text-xs font-bold text-muted hover:text-accent">← Operations Center</Link>
      <PageHeading
        eyebrow="Operations Center / Workspace 1"
        title="Threat Intelligence & Editorial"
        description="Review, correct, and retract public threat-intel feed items. Every action here is audit-logged."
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
          {items.length === 0 && <p className="text-sm text-muted">No threat-intel items found.</p>}
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-line/70 bg-surface p-5">
              {editingId === item.id ? (
                <EditRow
                  item={item}
                  onCancel={() => setEditingId(null)}
                  onSaved={(updated) => {
                    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
                    setEditingId(null);
                  }}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-base font-bold text-ink">{item.title}</p>
                        {item.retracted && (
                          <span className="rounded-full bg-danger/10 px-2.5 py-0.5 text-[11px] font-bold text-danger">Retracted</span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-ink/70">{item.summary}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
                        <span>{item.source_label}</span>
                        <span className="font-bold" style={{ color: SEVERITY_COLOR[item.severity] ?? undefined }}>
                          {label(item.severity)}
                        </span>
                        <span>{label(item.category)}</span>
                        {item.published_at && <span>Published {item.published_at}</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        onClick={() => setEditingId(item.id)}
                        className="rounded-full border border-line px-4 py-1.5 text-xs font-bold text-ink hover:border-accent"
                      >
                        Edit
                      </button>
                      {!item.retracted && (
                        <button
                          onClick={() => onRetract(item)}
                          className="rounded-full border border-danger/40 px-4 py-1.5 text-xs font-bold text-danger hover:bg-danger/10"
                        >
                          Retract
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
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
