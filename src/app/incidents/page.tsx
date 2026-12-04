"use client";

/**
 * Incident timeline & evidence (Phase 2, Milestone 2.2).
 *
 * Deliberately ONE page with inline expand-in-place, not a dynamic
 * /incidents/[incidentId] route — incident ids are arbitrary,
 * user-generated UUIDs with no fixed, buildable set, and this repo's
 * next.config.ts static-export mode needs generateStaticParams() for any
 * dynamic segment (see Safety Assist/Verify's own notes on that
 * constraint). The Digital Vault page already established the
 * expand-the-row-you-clicked pattern for exactly this reason — reused
 * here rather than inventing a second way to work around the same
 * constraint.
 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  api, ApiError, IncidentChecklistItem, IncidentChecklistResponse, IncidentEvidenceItem,
  IncidentEvidenceKind, IncidentStatus, IncidentSummary, IncidentTimelineEvent,
  IncidentTimelineEventKind,
} from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

const MAX_EVIDENCE_BYTES = 700_000; // mirrors the backend's cap

const EVENT_KIND_LABEL: Record<IncidentTimelineEventKind, string> = {
  first_contact: "First contact",
  suspicious_noticed: "Noticed something was off",
  info_shared: "Shared information",
  money_sent: "Sent money",
  account_compromised: "Account compromised",
  discovered_scam: "Realized it was a scam",
  reported: "Reported it",
  account_secured: "Secured an account",
  follow_up: "Follow-up",
  other: "Other",
};

const EVIDENCE_KIND_LABEL: Record<IncidentEvidenceKind, string> = {
  note: "Note",
  screenshot: "Screenshot",
  document: "Document",
  link: "Link",
  other: "Other",
};

const STATUS_LABEL: Record<IncidentStatus, string> = {
  active: "Active",
  resolved: "Resolved",
  archived: "Archived",
};

/** occurred_at always comes from an <input type="date"> as a bare
 *  "YYYY-MM-DD" — new Date("2026-11-20") parses that as UTC midnight, which
 *  then renders as the PREVIOUS day in any timezone behind UTC. Parsing the
 *  three components directly into a local-time Date avoids that off-by-one
 *  shift; anything that isn't a plain date (e.g. a future full ISO
 *  datetime) just displays as-is. */
function formatOccurredAt(occurredAt: string): string {
  const m = occurredAt.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return occurredAt;
  const [, y, mo, d] = m;
  return new Date(Number(y), Number(mo) - 1, Number(d)).toLocaleDateString();
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function NewIncidentForm({ onCreated }: { onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await api.createIncident("unknown", title.trim(), summary.trim() || undefined);
      setTitle("");
      setSummary("");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start that incident.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 rounded-2xl border border-line/70 p-6">
      <p className="font-display text-lg font-bold text-accent">Start tracking an incident</p>
      <input
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="A short name — e.g. “Fake IRS call, November”"
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      <textarea
        rows={3}
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="What happened, in your own words (optional — you can add this later)"
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      <p className="text-xs text-muted">
        Encrypted before it&apos;s stored. You can add a category, timeline events, and evidence once it&apos;s
        started.
      </p>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="self-start rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
      >
        {busy ? "Starting…" : "Start incident"}
      </button>
    </form>
  );
}

function EventRow({ event, onDeleted }: { event: IncidentTimelineEvent; onDeleted: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-line/60 p-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-accent">
          {formatOccurredAt(event.occurred_at)}
          {" · "}
          {EVENT_KIND_LABEL[event.kind]}
        </p>
        <p className="mt-1 text-sm font-semibold text-ink">{event.title}</p>
        {event.description && <p className="mt-1 text-xs text-muted">{event.description}</p>}
      </div>
      <button onClick={onDeleted} className="shrink-0 text-xs font-bold text-danger hover:underline">
        Remove
      </button>
    </div>
  );
}

function EvidenceRow({ item, onDeleted }: { item: IncidentEvidenceItem; onDeleted: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-line/60 p-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-accent">{EVIDENCE_KIND_LABEL[item.kind]}</p>
        <p className="mt-1 text-sm font-semibold text-ink">{item.title}</p>
        {item.description && <p className="mt-1 text-xs text-muted">{item.description}</p>}
        {item.external_url && (
          <a href={item.external_url} target="_blank" rel="noreferrer" className="mt-1 block text-xs text-accent underline">
            {item.external_url}
          </a>
        )}
        {item.has_attachment && <p className="mt-1 text-xs text-muted">📎 {item.filename || "Attached file"}</p>}
      </div>
      <button onClick={onDeleted} className="shrink-0 text-xs font-bold text-danger hover:underline">
        Remove
      </button>
    </div>
  );
}

function IncidentCard({ incident, onChanged }: { incident: IncidentSummary; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [events, setEvents] = useState<IncidentTimelineEvent[] | null>(null);
  const [evidence, setEvidence] = useState<IncidentEvidenceItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [eventDate, setEventDate] = useState("");
  const [eventKind, setEventKind] = useState<IncidentTimelineEventKind>("other");
  const [eventTitle, setEventTitle] = useState("");
  const [eventDesc, setEventDesc] = useState("");

  const [evKind, setEvKind] = useState<IncidentEvidenceKind>("note");
  const [evTitle, setEvTitle] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evUrl, setEvUrl] = useState("");
  const [evFile, setEvFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [checklist, setChecklist] = useState<IncidentChecklistResponse | null>(null);
  const [checklistLoading, setChecklistLoading] = useState(false);
  const [reportText, setReportText] = useState<string | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  async function loadChecklist() {
    setChecklistLoading(true);
    setError(null);
    try {
      setChecklist(await api.getIncidentChecklist(incident.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the recovery checklist.");
    } finally {
      setChecklistLoading(false);
    }
  }

  async function toggleChecklistItem(item: IncidentChecklistItem) {
    try {
      setChecklist(await api.toggleIncidentChecklistItem(incident.id, item.step_number, !item.done));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update that item.");
    }
  }

  async function loadReport() {
    setReportLoading(true);
    setError(null);
    try {
      const res = await api.getIncidentReport(incident.id);
      setReportText(res.report_text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate the report.");
    } finally {
      setReportLoading(false);
    }
  }

  function downloadReport() {
    if (!reportText) return;
    const blob = new Blob([reportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${incident.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "incident"}-report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function loadDetail() {
    setError(null);
    try {
      const [detail, ev, ed] = await Promise.all([
        api.getIncident(incident.id),
        api.listIncidentEvents(incident.id),
        api.listIncidentEvidence(incident.id),
      ]);
      setSummary(detail.summary ?? null);
      setEvents(ev.events);
      setEvidence(ed.evidence);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this incident.");
    }
  }

  async function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    await loadDetail();
  }

  async function setStatus(status: IncidentStatus) {
    setBusy(true);
    try {
      await api.updateIncident(incident.id, { status });
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    } finally {
      setBusy(false);
    }
  }

  async function removeIncident() {
    setBusy(true);
    try {
      await api.deleteIncident(incident.id);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this incident.");
      setBusy(false);
    }
  }

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!eventDate || !eventTitle.trim()) return;
    setBusy(true);
    try {
      await api.createIncidentEvent(incident.id, {
        occurred_at: eventDate, kind: eventKind, title: eventTitle.trim(), description: eventDesc.trim() || undefined,
      });
      setEventDate(""); setEventTitle(""); setEventDesc(""); setEventKind("other");
      await loadDetail();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add that event.");
    } finally {
      setBusy(false);
    }
  }

  async function removeEvent(eventId: string) {
    setBusy(true);
    try {
      await api.deleteIncidentEvent(incident.id, eventId);
      await loadDetail();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove that event.");
    } finally {
      setBusy(false);
    }
  }

  function onEvFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setError(null);
    if (f && f.size > MAX_EVIDENCE_BYTES) {
      setEvFile(null);
      if (fileRef.current) fileRef.current.value = "";
      setError("Evidence attachments are limited to about 700 KB. Please choose a smaller file.");
      return;
    }
    setEvFile(f);
  }

  async function addEvidence(e: React.FormEvent) {
    e.preventDefault();
    if (!evTitle.trim()) return;
    setBusy(true);
    try {
      let content_base64: string | undefined;
      if (evFile) {
        const buffer = await evFile.arrayBuffer();
        content_base64 = arrayBufferToBase64(buffer);
      }
      await api.createIncidentEvidence(incident.id, {
        kind: evKind, title: evTitle.trim(), description: evDesc.trim() || undefined,
        external_url: evUrl.trim() || undefined, filename: evFile?.name, content_base64,
      });
      setEvTitle(""); setEvDesc(""); setEvUrl(""); setEvFile(null); setEvKind("note");
      if (fileRef.current) fileRef.current.value = "";
      await loadDetail();
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add that evidence.");
    } finally {
      setBusy(false);
    }
  }

  async function removeEvidence(evidenceId: string) {
    setBusy(true);
    try {
      await api.deleteIncidentEvidence(incident.id, evidenceId);
      await loadDetail();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove that evidence.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent">
            {STATUS_LABEL[incident.status]}
          </span>
          <p className="mt-2 font-semibold text-ink">{incident.title}</p>
          <p className="text-xs text-muted">
            {incident.event_count} timeline {incident.event_count === 1 ? "event" : "events"} ·{" "}
            {incident.evidence_count} {incident.evidence_count === 1 ? "piece" : "pieces"} of evidence
          </p>
        </div>
        <button
          onClick={toggle}
          className="rounded-full bg-soft/40 px-4 py-2 text-xs font-bold text-ink/70 transition hover:bg-soft/60"
        >
          {open ? "Hide" : "Open"}
        </button>
      </div>

      {error && <p className="mt-3 text-sm font-semibold text-danger">{error}</p>}

      {open && (
        <div className="mt-4 flex flex-col gap-5 border-t border-line/60 pt-4">
          {summary && <p className="text-sm text-ink/80">{summary}</p>}

          <div className="flex flex-wrap gap-2">
            {(Object.keys(STATUS_LABEL) as IncidentStatus[]).map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                disabled={busy || incident.status === s}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition disabled:opacity-100 ${
                  incident.status === s ? "bg-accent text-bg" : "bg-soft/40 text-ink/70 hover:bg-soft/60"
                }`}
              >
                Mark {STATUS_LABEL[s]}
              </button>
            ))}
            <button
              onClick={removeIncident}
              disabled={busy}
              className="rounded-full bg-danger-soft px-3 py-1.5 text-xs font-bold text-danger disabled:opacity-50"
            >
              Delete incident
            </button>
          </div>

          <div>
            <p className="text-sm font-bold text-ink">Timeline</p>
            <div className="mt-2 flex flex-col gap-2">
              {events === null && <p className="text-xs text-muted">Loading…</p>}
              {events?.length === 0 && <p className="text-xs text-muted">No events yet.</p>}
              {events?.map((ev) => <EventRow key={ev.id} event={ev} onDeleted={() => removeEvent(ev.id)} />)}
            </div>
            <form onSubmit={addEvent} className="mt-3 flex flex-col gap-2 rounded-xl bg-soft/30 p-3">
              <div className="flex flex-wrap gap-2">
                <input
                  required type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)}
                  className="rounded-lg border border-line px-3 py-1.5 text-xs focus:border-accent focus:outline-none"
                />
                <select
                  value={eventKind} onChange={(e) => setEventKind(e.target.value as IncidentTimelineEventKind)}
                  className="rounded-lg border border-line px-3 py-1.5 text-xs focus:border-accent focus:outline-none"
                >
                  {(Object.keys(EVENT_KIND_LABEL) as IncidentTimelineEventKind[]).map((k) => (
                    <option key={k} value={k}>{EVENT_KIND_LABEL[k]}</option>
                  ))}
                </select>
              </div>
              <input
                required value={eventTitle} onChange={(e) => setEventTitle(e.target.value)}
                placeholder="What happened"
                className="rounded-lg border border-line px-3 py-1.5 text-xs focus:border-accent focus:outline-none"
              />
              <textarea
                rows={2} value={eventDesc} onChange={(e) => setEventDesc(e.target.value)}
                placeholder="Details (optional)"
                className="rounded-lg border border-line px-3 py-1.5 text-xs focus:border-accent focus:outline-none"
              />
              <button
                type="submit" disabled={busy}
                className="self-start rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50"
              >
                Add event
              </button>
            </form>
          </div>

          <div>
            <p className="text-sm font-bold text-ink">Evidence</p>
            <div className="mt-2 flex flex-col gap-2">
              {evidence === null && <p className="text-xs text-muted">Loading…</p>}
              {evidence?.length === 0 && <p className="text-xs text-muted">Nothing saved yet.</p>}
              {evidence?.map((it) => <EvidenceRow key={it.id} item={it} onDeleted={() => removeEvidence(it.id)} />)}
            </div>
            <form onSubmit={addEvidence} className="mt-3 flex flex-col gap-2 rounded-xl bg-soft/30 p-3">
              <select
                value={evKind} onChange={(e) => setEvKind(e.target.value as IncidentEvidenceKind)}
                className="rounded-lg border border-line px-3 py-1.5 text-xs focus:border-accent focus:outline-none"
              >
                {(Object.keys(EVIDENCE_KIND_LABEL) as IncidentEvidenceKind[]).map((k) => (
                  <option key={k} value={k}>{EVIDENCE_KIND_LABEL[k]}</option>
                ))}
              </select>
              <input
                required value={evTitle} onChange={(e) => setEvTitle(e.target.value)}
                placeholder="A short title"
                className="rounded-lg border border-line px-3 py-1.5 text-xs focus:border-accent focus:outline-none"
              />
              <textarea
                rows={2} value={evDesc} onChange={(e) => setEvDesc(e.target.value)}
                placeholder="Notes (optional)"
                className="rounded-lg border border-line px-3 py-1.5 text-xs focus:border-accent focus:outline-none"
              />
              <input
                value={evUrl} onChange={(e) => setEvUrl(e.target.value)}
                placeholder="Link (optional)"
                className="rounded-lg border border-line px-3 py-1.5 text-xs focus:border-accent focus:outline-none"
              />
              <input ref={fileRef} type="file" onChange={onEvFileChange} className="text-xs" />
              <p className="text-[11px] text-muted">Attachments up to about 700 KB. Encrypted before it&apos;s stored.</p>
              <button
                type="submit" disabled={busy}
                className="self-start rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50"
              >
                Add evidence
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-line bg-soft/30 p-3">
            <p className="text-sm font-bold text-ink">Recovery checklist</p>
            {checklist === null && (
              <button
                type="button" onClick={loadChecklist} disabled={checklistLoading}
                className="mt-2 rounded-full border border-line px-4 py-1.5 text-xs font-bold text-ink disabled:opacity-50"
              >
                {checklistLoading ? "Generating…" : "Show recovery checklist"}
              </button>
            )}
            {checklist !== null && (
              <div className="mt-2 flex flex-col gap-2">
                <p className="text-xs font-bold text-ink">{checklist.headline}</p>
                {checklist.key_warning && (
                  <p className="text-xs text-muted">{checklist.key_warning}</p>
                )}
                <ul className="flex flex-col gap-2">
                  {checklist.items.map((item) => (
                    <li key={item.step_number} className="flex items-start gap-2 rounded-lg border border-line bg-bg px-3 py-2">
                      <input
                        type="checkbox" checked={item.done}
                        onChange={() => toggleChecklistItem(item)}
                        className="mt-0.5"
                      />
                      <div>
                        <p className={`text-xs font-bold ${item.done ? "text-muted line-through" : "text-ink"}`}>
                          {item.title}
                        </p>
                        <p className="text-xs text-muted">{item.action}</p>
                        {(item.who_to_contact || item.phone_or_url) && (
                          <p className="mt-0.5 text-[11px] text-muted">
                            {item.who_to_contact}{item.who_to_contact && item.phone_or_url ? " — " : ""}{item.phone_or_url}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-line bg-soft/30 p-3">
            <p className="text-sm font-bold text-ink">Report</p>
            {reportText === null && (
              <button
                type="button" onClick={loadReport} disabled={reportLoading}
                className="mt-2 rounded-full border border-line px-4 py-1.5 text-xs font-bold text-ink disabled:opacity-50"
              >
                {reportLoading ? "Generating…" : "Export report"}
              </button>
            )}
            {reportText !== null && (
              <div className="mt-2 flex flex-col gap-2">
                <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-bg p-3 text-[11px] text-ink">
                  {reportText}
                </pre>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(reportText)}
                    className="rounded-full border border-line px-4 py-1.5 text-xs font-bold text-ink"
                  >
                    Copy
                  </button>
                  <button
                    type="button" onClick={downloadReport}
                    className="rounded-full border border-line px-4 py-1.5 text-xs font-bold text-ink"
                  >
                    Download .txt
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function IncidentsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [incidents, setIncidents] = useState<IncidentSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  async function load() {
    try {
      const res = await api.listIncidents();
      setIncidents(res.incidents);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load your incidents.");
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) load();
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-3xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <PageHeading
        eyebrow="Recovery & family safety"
        title="Incident timeline & evidence"
        description="Keep what happened, in order, and anything you want to hold onto — a note, a screenshot, a link — all in one private place."
      />

      <NewIncidentForm onCreated={load} />

      {error && <p className="mt-6 text-sm font-semibold text-danger">{error}</p>}

      <div className="mt-8 flex flex-col gap-4">
        {incidents === null && <p className="text-sm text-muted">Loading…</p>}
        {incidents !== null && incidents.length === 0 && (
          <p className="text-sm text-muted">Nothing tracked yet — start one above.</p>
        )}
        {incidents?.map((inc) => (
          <IncidentCard key={inc.id} incident={inc} onChanged={load} />
        ))}
      </div>
    </div>
  );
}
