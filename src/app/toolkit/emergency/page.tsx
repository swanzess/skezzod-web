"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, VaultAccessRequestItem } from "@/lib/api";

const STATUS_STYLE: Record<string, { bg: string; fg: string }> = {
  pending: { bg: "#FFF4E5", fg: "#B45309" },
  approved: { bg: "#EAF6EE", fg: "#1A7A4A" },
  denied: { bg: "var(--danger-soft)", fg: "var(--danger)" },
  expired: { bg: "#F1F1F1", fg: "#6B7280" },
};

function RequestAccessForm({ ownerUid, ownerName }: { ownerUid: string; ownerName: string }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.requestVaultAccess(ownerUid, reason.trim() || undefined);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send that request.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="mt-6 rounded-2xl border border-accent/40 bg-soft/30 p-6">
        <p className="text-sm font-semibold text-accent">
          Request sent to {ownerName}. They&apos;ll need to open NeriNest and approve it themselves — there&apos;s
          no notification sent to them automatically yet.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 rounded-2xl border border-line/70 p-6">
      <p className="font-display text-lg font-bold text-accent">Request access to {ownerName}&apos;s vault</p>
      <textarea
        rows={2}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Why you need access right now (optional)"
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="self-start rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
      >
        {busy ? "Sending…" : "Send request"}
      </button>
    </form>
  );
}

function EmergencyVaultAccess() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const params = useSearchParams();
  const ownerUid = params.get("owner");
  const ownerName = params.get("name") ?? "this person";

  const [incoming, setIncoming] = useState<VaultAccessRequestItem[]>([]);
  const [sent, setSent] = useState<VaultAccessRequestItem[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  async function load() {
    try {
      const [inc, out] = await Promise.all([api.listIncomingVaultAccessRequests(), api.listSentVaultAccessRequests()]);
      setIncoming(inc.requests);
      setSent(out.requests);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load vault access requests.");
    }
  }

  useEffect(() => {
    // A legitimate data-fetch effect (loads this page's data once a
    // signed-in user is known), not the derived-state anti-pattern this
    // repo's lint rule otherwise targets.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) load();
  }, [user]);

  async function decide(id: string, approve: boolean) {
    setBusyId(id);
    try {
      await api.decideVaultAccessRequest(id, approve);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const pendingIncoming = incoming.filter((r) => r.status === "pending");

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">Emergency vault access</h1>
      <p className="mt-2 text-sm text-muted">
        A trusted circle member can ask for access to your vault — you always decide, and nothing unlocks
        automatically.
      </p>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      {ownerUid && <RequestAccessForm ownerUid={ownerUid} ownerName={ownerName} />}

      <div className="mt-8 rounded-2xl border border-line/70 p-6">
        <p className="font-display text-lg font-bold text-accent">Waiting on your decision</p>
        {pendingIncoming.length === 0 && <p className="mt-2 text-sm text-muted">Nothing waiting right now.</p>}
        <div className="mt-3 flex flex-col gap-3">
          {pendingIncoming.map((r) => (
            <div key={r.id} className="rounded-xl border border-line/70 p-4">
              <p className="text-sm font-semibold text-ink">{r.requester_name} requested access</p>
              {r.reason && <p className="mt-1 text-sm text-muted">&ldquo;{r.reason}&rdquo;</p>}
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => decide(r.id, true)}
                  disabled={busyId === r.id}
                  className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  onClick={() => decide(r.id, false)}
                  disabled={busyId === r.id}
                  className="rounded-full bg-danger-soft px-4 py-1.5 text-xs font-bold text-danger disabled:opacity-50"
                >
                  Deny
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="font-display text-lg font-bold text-accent">Requests you&apos;ve sent</p>
        {sent.length === 0 && <p className="mt-2 text-sm text-muted">You haven&apos;t requested anyone&apos;s vault.</p>}
        <div className="mt-3 flex flex-col gap-2">
          {sent.map((r) => (
            <div key={r.id} className="rounded-xl border border-line/50 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-ink/80">To owner</p>
                <span
                  className="rounded-full px-3 py-1 text-xs font-bold capitalize"
                  style={{ backgroundColor: STATUS_STYLE[r.status]?.bg, color: STATUS_STYLE[r.status]?.fg }}
                >
                  {r.status}
                </span>
              </div>
              {r.status === "approved" && (
                <p className="mt-2 text-xs text-muted">
                  They still need to share the information with you directly — nothing unlocks automatically in the
                  app.
                </p>
              )}
              {r.status === "expired" && (
                <p className="mt-2 text-xs text-muted">This request timed out before they decided. Send a new one if you still need it.</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <Link href="/family" className="mt-6 inline-block text-sm font-semibold text-accent">
        ← Back to your family circle
      </Link>
    </div>
  );
}

export default function EmergencyVaultAccessPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>}>
      <EmergencyVaultAccess />
    </Suspense>
  );
}
