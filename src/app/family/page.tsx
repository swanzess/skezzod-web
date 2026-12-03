"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  api, ApiError, CircleMember, VaultAccessRequestItem,
} from "@/lib/api";

function InviteCard({
  code,
  expiresAt,
  onRefresh,
}: {
  code: string | null;
  expiresAt: string | null;
  onRefresh: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function createCode() {
    setBusy(true);
    setError(null);
    try {
      await api.createCircleInvite();
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create an invite code.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard permission denied — the code is still shown on screen to copy by hand */
    }
  }

  async function share() {
    if (!code) return;
    const text = `Join my NeriNest family circle — enter this code in the app: ${code}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        /* user cancelled the native share sheet */
      }
    } else {
      copy();
    }
  }

  return (
    <div className="rounded-2xl border border-line/70 p-6">
      <p className="font-display text-lg font-bold text-accent">Invite someone to your circle</p>
      <p className="mt-1 text-sm text-muted">
        No email goes out automatically — this is a short code you share yourself (text, call, or in person).
      </p>

      {code ? (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="rounded-xl bg-soft px-5 py-3 font-mono text-2xl font-bold tracking-[0.2em] text-accent">
              {code}
            </span>
            <button
              onClick={copy}
              className="rounded-full bg-soft/40 px-4 py-2 text-xs font-bold text-ink/70 transition hover:bg-soft/60"
            >
              {copied ? "Copied!" : "Copy code"}
            </button>
            <button
              onClick={share}
              className="rounded-full bg-accent px-4 py-2 text-xs font-bold text-bg transition hover:bg-accent/90"
            >
              Share…
            </button>
          </div>
          {expiresAt && (
            <p className="mt-2 text-xs text-muted">Expires {new Date(expiresAt).toLocaleDateString()}</p>
          )}
        </>
      ) : (
        <button
          onClick={createCode}
          disabled={busy}
          className="mt-4 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Creating…" : "Generate an invite code"}
        </button>
      )}
      {error && <p className="mt-3 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}

function AcceptCard({ onJoined }: { onJoined: () => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await api.acceptCircleInvite(code.trim());
      setSuccess(res.member ? `Connected with ${res.member.name}.` : "Connected.");
      setCode("");
      onJoined();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn't work.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 rounded-2xl border border-line/70 p-6">
      <p className="font-display text-lg font-bold text-accent">Have a code from someone else?</p>
      <div className="flex flex-wrap gap-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Enter their 6-character code"
          maxLength={16}
          className="min-w-0 flex-1 rounded-xl border border-line px-4 py-2.5 font-mono text-sm uppercase tracking-widest focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Joining…" : "Join circle"}
        </button>
      </div>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {success && <p className="text-sm font-semibold text-accent">{success}</p>}
    </form>
  );
}

function MembersList({ members, onRemoved }: { members: CircleMember[]; onRemoved: () => void }) {
  const [busyUid, setBusyUid] = useState<string | null>(null);

  async function remove(uid: string) {
    setBusyUid(uid);
    try {
      await api.removeCircleMember(uid);
      onRemoved();
    } finally {
      setBusyUid(null);
    }
  }

  if (members.length === 0) {
    return <p className="mt-4 text-sm text-muted">No one in your circle yet.</p>;
  }

  return (
    <div className="mt-4 flex flex-col divide-y divide-line/50">
      {members.map((m) => (
        <div key={m.uid} className="flex items-center justify-between gap-3 py-3">
          <div>
            <p className="text-sm font-semibold text-ink">{m.name}</p>
            <p className="text-xs text-muted">Connected {new Date(m.connected_at).toLocaleDateString()}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/toolkit/emergency?owner=${encodeURIComponent(m.uid)}&name=${encodeURIComponent(m.name)}`}
              className="text-xs font-bold text-accent"
            >
              Request vault access
            </Link>
            <button
              onClick={() => remove(m.uid)}
              disabled={busyUid === m.uid}
              className="text-xs font-semibold text-muted hover:text-danger disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function IncomingRequests({
  requests,
  onDecided,
}: {
  requests: VaultAccessRequestItem[];
  onDecided: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const pending = requests.filter((r) => r.status === "pending");

  async function decide(id: string, approve: boolean) {
    setBusyId(id);
    try {
      await api.decideVaultAccessRequest(id, approve);
      onDecided();
    } finally {
      setBusyId(null);
    }
  }

  if (pending.length === 0) return null;

  return (
    <div className="mt-6 rounded-2xl border border-accent/40 bg-soft/30 p-6">
      <p className="font-display text-lg font-bold text-accent">Vault access requests waiting on you</p>
      <div className="mt-3 flex flex-col gap-3">
        {pending.map((r) => (
          <div key={r.id} className="rounded-xl border border-line/70 bg-surface p-4">
            <p className="text-sm font-semibold text-ink">{r.requester_name} wants emergency vault access</p>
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
  );
}

export default function FamilyPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [members, setMembers] = useState<CircleMember[]>([]);
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const [pendingExpires, setPendingExpires] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<VaultAccessRequestItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  async function load() {
    try {
      const [m, reqs] = await Promise.all([api.listCircleMembers(), api.listIncomingVaultAccessRequests()]);
      setMembers(m.members);
      setPendingCode(m.pending_invite_code);
      setPendingExpires(m.pending_invite_expires_at);
      setIncoming(reqs.requests);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load your family circle.");
    }
  }

  useEffect(() => {
    // A legitimate data-fetch effect (loads this page's data once a
    // signed-in user is known), not the derived-state anti-pattern this
    // repo's lint rule otherwise targets.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) load();
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Personal security</p>
      <h1 className="mt-1.5 font-display text-3xl font-bold text-ink">Your family circle</h1>
      <p className="mt-2 text-sm text-muted">
        Connect with people you trust so they can be asked for emergency vault access — or ask them yourself.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/toolkit/family-phrase"
          className="rounded-full border border-line px-4 py-2 text-xs font-bold text-ink/70 transition hover:border-accent hover:text-accent"
        >
          Family safety phrase →
        </Link>
      </div>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      <IncomingRequests requests={incoming} onDecided={load} />

      <div className="mt-6 flex flex-col gap-6">
        <InviteCard code={pendingCode} expiresAt={pendingExpires} onRefresh={load} />
        <AcceptCard onJoined={load} />
      </div>

      <div className="mt-8 rounded-2xl border border-line/70 p-6">
        <p className="font-display text-lg font-bold text-accent">Your circle</p>
        <MembersList members={members} onRemoved={load} />
      </div>
    </div>
  );
}
