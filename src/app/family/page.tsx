"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToolkit } from "@/context/ToolkitContext";
import {
  api, ApiError, CheckinRequestItem, CheckinResponseValue, CircleMember,
  FamilyChallengeResponse, HistoryItem, SecondOpinionRequestItem, SecondOpinionValue,
  VaultAccessRequestItem,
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

function AskOpinionPanel({
  member,
  history,
  onSent,
  onClose,
}: {
  member: CircleMember;
  history: HistoryItem[];
  onSent: () => void;
  onClose: () => void;
}) {
  const [entryId, setEntryId] = useState(history[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    if (!entryId) return;
    setBusy(true);
    setError(null);
    try {
      await api.requestSecondOpinion(member.uid, entryId, note.trim() || undefined);
      onSent();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send that request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-line/70 bg-soft/30 p-4">
      <p className="text-sm font-semibold text-ink">Ask {member.name} what they think</p>
      {history.length === 0 ? (
        <p className="mt-2 text-xs text-muted">
          You don&rsquo;t have any checks in your history yet — run a check first, then come back here to share it.
        </p>
      ) : (
        <>
          <label className="mt-3 block text-xs font-bold uppercase tracking-wide text-muted">Which check?</label>
          <select
            value={entryId}
            onChange={(e) => setEntryId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-accent focus:outline-none"
          >
            {history.map((h) => (
              <option key={h.id} value={h.id}>
                {h.verdict} — {h.summary.slice(0, 60)}
              </option>
            ))}
          </select>
          <label className="mt-3 block text-xs font-bold uppercase tracking-wide text-muted">
            A note for them (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            rows={2}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-accent focus:outline-none"
            placeholder="What do you think about this one?"
          />
          <div className="mt-3 flex gap-2">
            <button
              onClick={send}
              disabled={busy}
              className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50"
            >
              {busy ? "Sending…" : "Send"}
            </button>
            <button
              onClick={onClose}
              className="rounded-full bg-soft/60 px-4 py-1.5 text-xs font-semibold text-ink/70"
            >
              Cancel
            </button>
          </div>
        </>
      )}
      {error && <p className="mt-2 text-xs font-semibold text-danger">{error}</p>}
    </div>
  );
}

function CheckinPanel({
  member,
  onSent,
  onClose,
}: {
  member: CircleMember;
  onSent: () => void;
  onClose: () => void;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setBusy(true);
    setError(null);
    try {
      await api.requestCheckin(member.uid, note.trim() || undefined);
      onSent();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send that check-in request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-line/70 bg-soft/30 p-4">
      <p className="text-sm font-semibold text-ink">Ask {member.name} to check in</p>
      <p className="mt-1 text-xs text-muted">
        This sends a one-time ping — it&rsquo;s not a location share or a recurring schedule.
      </p>
      <label className="mt-3 block text-xs font-bold uppercase tracking-wide text-muted">
        A note for them (optional)
      </label>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={500}
        rows={2}
        className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-accent focus:outline-none"
        placeholder="Just checking in — are you ok?"
      />
      <div className="mt-3 flex gap-2">
        <button
          onClick={send}
          disabled={busy}
          className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50"
        >
          {busy ? "Sending…" : "Send"}
        </button>
        <button
          onClick={onClose}
          className="rounded-full bg-soft/60 px-4 py-1.5 text-xs font-semibold text-ink/70"
        >
          Cancel
        </button>
      </div>
      {error && <p className="mt-2 text-xs font-semibold text-danger">{error}</p>}
    </div>
  );
}

function MembersList({
  members,
  history,
  onRemoved,
  onOpinionSent,
  onCheckinSent,
}: {
  members: CircleMember[];
  history: HistoryItem[];
  onRemoved: () => void;
  onOpinionSent: () => void;
  onCheckinSent: () => void;
}) {
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [askingUid, setAskingUid] = useState<string | null>(null);
  const [checkinUid, setCheckinUid] = useState<string | null>(null);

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
        <div key={m.uid} className="py-3">
          <div className="flex items-center justify-between gap-3">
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
                onClick={() => setAskingUid(askingUid === m.uid ? null : m.uid)}
                className="text-xs font-bold text-accent"
              >
                Ask for a second opinion
              </button>
              <button
                onClick={() => setCheckinUid(checkinUid === m.uid ? null : m.uid)}
                className="text-xs font-bold text-accent"
              >
                Ask to check in
              </button>
              <button
                onClick={() => remove(m.uid)}
                disabled={busyUid === m.uid}
                className="text-xs font-semibold text-muted hover:text-danger disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          </div>
          {askingUid === m.uid && (
            <AskOpinionPanel
              member={m}
              history={history}
              onSent={onOpinionSent}
              onClose={() => setAskingUid(null)}
            />
          )}
          {checkinUid === m.uid && (
            <CheckinPanel
              member={m}
              onSent={onCheckinSent}
              onClose={() => setCheckinUid(null)}
            />
          )}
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

const OPINION_LABEL: Record<SecondOpinionValue, string> = {
  agree: "Agree, this looks like a scam",
  disagree: "Disagree, this looks fine",
  not_sure: "Not sure either way",
};

function IncomingOpinions({
  requests,
  onDecided,
}: {
  requests: SecondOpinionRequestItem[];
  onDecided: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const pending = requests.filter((r) => r.status === "pending");

  async function answer(id: string, opinion: SecondOpinionValue) {
    setBusyId(id);
    try {
      await api.respondSecondOpinion(id, opinion, noteById[id]?.trim() || undefined);
      onDecided();
    } finally {
      setBusyId(null);
    }
  }

  async function decline(id: string) {
    setBusyId(id);
    try {
      await api.declineSecondOpinion(id);
      onDecided();
    } finally {
      setBusyId(null);
    }
  }

  if (pending.length === 0) return null;

  return (
    <div className="mt-6 rounded-2xl border border-accent/40 bg-soft/30 p-6">
      <p className="font-display text-lg font-bold text-accent">Second opinions requested of you</p>
      <div className="mt-3 flex flex-col gap-3">
        {pending.map((r) => (
          <div key={r.id} className="rounded-xl border border-line/70 bg-surface p-4">
            <p className="text-sm font-semibold text-ink">{r.requester_name} wants your take on a check</p>
            <p className="mt-1 text-sm text-muted">
              {r.check.verdict} — &ldquo;{r.check.summary}&rdquo;
            </p>
            {r.note && <p className="mt-1 text-sm italic text-muted">&ldquo;{r.note}&rdquo;</p>}
            <textarea
              value={noteById[r.id] ?? ""}
              onChange={(e) => setNoteById((prev) => ({ ...prev, [r.id]: e.target.value }))}
              maxLength={500}
              rows={2}
              placeholder="A note back to them (optional)"
              className="mt-3 w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => answer(r.id, "agree")}
                disabled={busyId === r.id}
                className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50"
              >
                Agree, scam
              </button>
              <button
                onClick={() => answer(r.id, "disagree")}
                disabled={busyId === r.id}
                className="rounded-full bg-soft/60 px-4 py-1.5 text-xs font-bold text-ink/70 disabled:opacity-50"
              >
                Disagree, fine
              </button>
              <button
                onClick={() => answer(r.id, "not_sure")}
                disabled={busyId === r.id}
                className="rounded-full bg-soft/60 px-4 py-1.5 text-xs font-bold text-ink/70 disabled:opacity-50"
              >
                Not sure
              </button>
              <button
                onClick={() => decline(r.id)}
                disabled={busyId === r.id}
                className="rounded-full bg-danger-soft px-4 py-1.5 text-xs font-bold text-danger disabled:opacity-50"
              >
                Decline
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SentOpinions({ requests }: { requests: SecondOpinionRequestItem[] }) {
  if (requests.length === 0) return null;

  return (
    <div className="mt-8 rounded-2xl border border-line/70 p-6">
      <p className="font-display text-lg font-bold text-accent">Second opinions you&rsquo;ve asked for</p>
      <div className="mt-4 flex flex-col divide-y divide-line/50">
        {requests.map((r) => (
          <div key={r.id} className="py-3">
            <p className="text-sm font-semibold text-ink">
              Asked {r.responder_name} about: {r.check.verdict} — &ldquo;{r.check.summary}&rdquo;
            </p>
            <p className="mt-1 text-xs text-muted">
              {r.status === "pending" && "Waiting on their reply."}
              {r.status === "declined" && "They declined to weigh in."}
              {r.status === "answered" && r.opinion && OPINION_LABEL[r.opinion]}
            </p>
            {r.opinion_note && <p className="mt-1 text-sm italic text-muted">&ldquo;{r.opinion_note}&rdquo;</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function IncomingCheckins({
  requests,
  onAnswered,
}: {
  requests: CheckinRequestItem[];
  onAnswered: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const pending = requests.filter((r) => r.status === "pending");

  async function answer(id: string, response: CheckinResponseValue) {
    setBusyId(id);
    try {
      await api.respondCheckin(id, response, noteById[id]?.trim() || undefined);
      onAnswered();
    } finally {
      setBusyId(null);
    }
  }

  if (pending.length === 0) return null;

  return (
    <div className="mt-6 rounded-2xl border border-accent/40 bg-soft/30 p-6">
      <p className="font-display text-lg font-bold text-accent">Someone&rsquo;s checking in on you</p>
      <div className="mt-3 flex flex-col gap-3">
        {pending.map((r) => (
          <div key={r.id} className="rounded-xl border border-line/70 bg-surface p-4">
            <p className="text-sm font-semibold text-ink">{r.requester_name} wants to know you&rsquo;re ok</p>
            {r.note && <p className="mt-1 text-sm italic text-muted">&ldquo;{r.note}&rdquo;</p>}
            <textarea
              value={noteById[r.id] ?? ""}
              onChange={(e) => setNoteById((prev) => ({ ...prev, [r.id]: e.target.value }))}
              maxLength={500}
              rows={2}
              placeholder="A note back to them (optional)"
              className="mt-3 w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => answer(r.id, "im_ok")}
                disabled={busyId === r.id}
                className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-bg disabled:opacity-50"
              >
                I&rsquo;m ok
              </button>
              <button
                onClick={() => answer(r.id, "need_help")}
                disabled={busyId === r.id}
                className="rounded-full bg-danger-soft px-4 py-1.5 text-xs font-bold text-danger disabled:opacity-50"
              >
                I need help
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SentCheckins({ requests }: { requests: CheckinRequestItem[] }) {
  if (requests.length === 0) return null;

  return (
    <div className="mt-8 rounded-2xl border border-line/70 p-6">
      <p className="font-display text-lg font-bold text-accent">Check-ins you&rsquo;ve sent</p>
      <div className="mt-4 flex flex-col divide-y divide-line/50">
        {requests.map((r) => (
          <div key={r.id} className="py-3">
            <p className="text-sm font-semibold text-ink">Asked {r.responder_name} to check in</p>
            <p className="mt-1 text-xs text-muted">
              {r.status === "pending" && "Waiting to hear back."}
              {r.status === "responded" && r.response === "im_ok" && "They said they're ok."}
              {r.status === "responded" && r.response === "need_help" && "They said they need help."}
            </p>
            {r.response_note && <p className="mt-1 text-sm italic text-muted">&ldquo;{r.response_note}&rdquo;</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function LearningChallengeCard({
  challenge,
  onShared,
}: {
  challenge: FamilyChallengeResponse | null;
  onShared: () => void;
}) {
  const { prefs, update } = useToolkit();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      await update({ shares_learning_progress: !prefs.shares_learning_progress });
      onShared();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update that setting.");
    } finally {
      setBusy(false);
    }
  }

  if (!challenge) return null;

  const ranked = [challenge.you, ...challenge.members].sort(
    (a, b) => b.learning_streak_days - a.learning_streak_days,
  );

  return (
    <div className="mt-8 rounded-2xl border border-line/70 p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold text-accent">Family learning challenge</p>
        <Link href="/learn" className="text-xs font-bold text-accent">
          Do today&rsquo;s lesson →
        </Link>
      </div>

      <div className="mt-4 flex flex-col divide-y divide-line/50">
        {ranked.map((m) => (
          <div key={m.uid} className="flex items-center justify-between gap-3 py-2.5">
            <p className="text-sm font-semibold text-ink">
              {m.is_you ? "You" : m.name}
            </p>
            <div className="flex items-center gap-2">
              {m.completed_today && (
                <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] font-bold text-accent">
                  Done today
                </span>
              )}
              <span className="font-mono text-sm font-bold text-ink">
                🔥 {m.learning_streak_days}{" "}
                <span className="font-sans text-xs font-semibold text-muted">
                  {m.learning_streak_days === 1 ? "day" : "days"}
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4 rounded-xl bg-soft/30 p-4">
        <div>
          <p className="text-sm font-semibold text-ink">Share my learning streak</p>
          <p className="mt-0.5 text-xs text-muted">
            When off, your circle never sees your streak — not even as a zero.
          </p>
        </div>
        <button
          onClick={toggle}
          disabled={busy}
          aria-pressed={prefs.shares_learning_progress}
          className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${
            prefs.shares_learning_progress ? "bg-accent" : "bg-line"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-transform ${
              prefs.shares_learning_progress ? "translate-x-5" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>

      {error && <p className="mt-2 text-xs font-semibold text-danger">{error}</p>}
      <p className="mt-3 text-xs text-muted">{challenge.disclaimer}</p>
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
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [incomingOpinions, setIncomingOpinions] = useState<SecondOpinionRequestItem[]>([]);
  const [sentOpinions, setSentOpinions] = useState<SecondOpinionRequestItem[]>([]);
  const [incomingCheckins, setIncomingCheckins] = useState<CheckinRequestItem[]>([]);
  const [sentCheckins, setSentCheckins] = useState<CheckinRequestItem[]>([]);
  const [challenge, setChallenge] = useState<FamilyChallengeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  async function load() {
    try {
      const [m, reqs, hist, opinionsIn, opinionsSent, checkinsIn, checkinsSent, learningChallenge] =
        await Promise.all([
          api.listCircleMembers(),
          api.listIncomingVaultAccessRequests(),
          api.listHistory(),
          api.listIncomingSecondOpinions(),
          api.listSentSecondOpinions(),
          api.listIncomingCheckins(),
          api.listSentCheckins(),
          api.getLearningChallenge(),
        ]);
      setMembers(m.members);
      setPendingCode(m.pending_invite_code);
      setPendingExpires(m.pending_invite_expires_at);
      setIncoming(reqs.requests);
      setHistory(hist.items);
      setIncomingOpinions(opinionsIn.requests);
      setSentOpinions(opinionsSent.requests);
      setIncomingCheckins(checkinsIn.requests);
      setSentCheckins(checkinsSent.requests);
      setChallenge(learningChallenge);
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
        <Link
          href="/family/safety-plan"
          className="rounded-full border border-line px-4 py-2 text-xs font-bold text-ink/70 transition hover:border-accent hover:text-accent"
        >
          Family safety plan →
        </Link>
      </div>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      <IncomingRequests requests={incoming} onDecided={load} />
      <IncomingOpinions requests={incomingOpinions} onDecided={load} />
      <IncomingCheckins requests={incomingCheckins} onAnswered={load} />

      <div className="mt-6 flex flex-col gap-6">
        <InviteCard code={pendingCode} expiresAt={pendingExpires} onRefresh={load} />
        <AcceptCard onJoined={load} />
      </div>

      <div className="mt-8 rounded-2xl border border-line/70 p-6">
        <p className="font-display text-lg font-bold text-accent">Your circle</p>
        <MembersList
          members={members}
          history={history}
          onRemoved={load}
          onOpinionSent={load}
          onCheckinSent={load}
        />
      </div>

      <LearningChallengeCard challenge={challenge} onShared={load} />

      <SentOpinions requests={sentOpinions} />
      <SentCheckins requests={sentCheckins} />
    </div>
  );
}
