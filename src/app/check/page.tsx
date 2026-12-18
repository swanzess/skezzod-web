"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, DecodeResponse, LookupPhoneResponse, MediaType } from "@/lib/api";
import { VerdictCard } from "@/components/VerdictCard";

type Tab = "message" | "media" | "phone";

const TABS: { id: Tab; label: string }[] = [
  { id: "message", label: "Message" },
  { id: "media", label: "Photo/Video" },
  { id: "phone", label: "Phone number" },
];

const PHONE_RISK_STYLE: Record<LookupPhoneResponse["risk_level"], { bg: string; fg: string; label: string }> = {
  high: { bg: "var(--danger-soft)", fg: "var(--danger)", label: "High risk" },
  medium: { bg: "#FFF4E5", fg: "#B45309", label: "Some risk" },
  low: { bg: "#EAF6EE", fg: "#1A7A4A", label: "Low risk" },
  unknown: { bg: "#F1F1F4", fg: "#51525C", label: "Not enough to go on" },
};

/**
 * Computes a SHA-256 hex digest of a File's bytes entirely in the browser.
 * The file itself is never uploaded — the backend's decode/media stub takes
 * a stable content reference (media_ref), not raw bytes, so this hash is
 * what gets sent.
 */
async function fileToContentRef(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function saveMediaVerdict(payload: unknown) {
  try {
    window.sessionStorage.setItem("nh.lastMediaVerdict", JSON.stringify(payload));
  } catch {
    /* private-mode / quota — the verdict page will just show its empty state */
  }
}

/** Fire-and-forget: logs a check's outcome to /history AFTER a verdict is
 *  already in hand. Never sends the raw message/photo/number — only a
 *  short, already-derived summary (the verdict's own summary text, flagged
 *  artifacts, or a risk label), same "stateless checker, client logs after"
 *  pattern this app already uses for breach-check-then-refresh-summary. A
 *  failure here never surfaces to the user — history is a convenience on
 *  top of the check, not a condition of it. */
function logHistory(kind: "message" | "media" | "phone", verdict: string, summary: string, category?: string | null) {
  void api.logHistory(kind, verdict, summary.slice(0, 200), category).catch(() => {});
}

export default function CheckPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<Tab>("message");

  // ── Message tab state ──────────────────────────────────────────────────
  const [content, setContent] = useState("");
  const [result, setResult] = useState<DecodeResponse | null>(null);
  const [msgError, setMsgError] = useState<string | null>(null);
  const [msgBusy, setMsgBusy] = useState(false);

  // ── Photo/Video tab state ───────────────────────────────────────────────
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mediaType, setMediaType] = useState<MediaType>("image");
  const [fileName, setFileName] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [mediaBusy, setMediaBusy] = useState(false);

  // ── Phone tab state ──────────────────────────────────────────────────────
  const [phone, setPhone] = useState("");
  const [phoneResult, setPhoneResult] = useState<LookupPhoneResponse | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [phoneBusy, setPhoneBusy] = useState(false);

  async function onSubmitMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setMsgBusy(true);
    setMsgError(null);
    setResult(null);
    try {
      const res = await api.decode({ content: content.trim(), input_type: "text" });
      setResult(res);
      logHistory("message", res.verdict, res.summary || res.category, res.category);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setMsgError(err.message);
      } else {
        setMsgError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    } finally {
      setMsgBusy(false);
    }
  }

  async function onSubmitMedia(e: React.FormEvent) {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;
    setMediaBusy(true);
    setMediaError(null);
    try {
      const media_ref = await fileToContentRef(file);
      const res = await api.decodeMedia({
        media_type: mediaType,
        media_ref,
      });
      saveMediaVerdict(res);
      logHistory(
        "media",
        res.verdict,
        res.flagged_artifacts.length > 0
          ? `${mediaType} — ${res.flagged_artifacts.join(", ")}`
          : `${mediaType} — no artifacts flagged`,
      );
      router.push("/check/deepfake-verdict");
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setMediaError(err.message);
      } else {
        setMediaError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    } finally {
      setMediaBusy(false);
    }
  }

  async function onSubmitPhone(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return;
    setPhoneBusy(true);
    setPhoneError(null);
    setPhoneResult(null);
    try {
      const res = await api.lookupPhone(phone.trim());
      setPhoneResult(res);
      logHistory("phone", res.risk_level.toUpperCase(), res.common_label ?? "Phone number check");
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setPhoneError(err.message);
      } else {
        setPhoneError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    } finally {
      setPhoneBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">Check it</h1>
      <p className="mt-2 text-sm text-muted">
        Paste a suspicious message, upload a photo or video, or look up a phone number. We&apos;ll tell you what we
        see.
      </p>

      {!loading && !user && (
        <div className="mt-6 rounded-xl border border-line bg-soft/20 p-4 text-sm text-ink/80">
          <Link href="/signup" className="font-bold text-accent">
            Create a free account
          </Link>{" "}
          to run a check — free plan includes 5 a day, no credit card required.
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              tab === t.id ? "bg-accent text-bg" : "bg-soft/30 text-ink/70 hover:bg-soft/50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "message" && (
        <>
          <form onSubmit={onSubmitMessage} className="mt-6 flex flex-col gap-4">
            <textarea
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste the text, email, or link here…"
              className="rounded-xl border border-line px-4 py-3 text-sm focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={msgBusy || !user}
              className="self-start rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
            >
              {msgBusy ? "Checking…" : "Check it"}
            </button>
          </form>

          {msgError && (
            <p className="mt-6 rounded-xl bg-danger-soft p-4 text-sm font-semibold text-danger">{msgError}</p>
          )}

          {result && (
            <div className="mt-8">
              <VerdictCard result={result} />
            </div>
          )}
        </>
      )}

      {tab === "media" && (
        <>
          <form onSubmit={onSubmitMedia} className="mt-6 flex flex-col gap-4">
            <div className="flex gap-2">
              {(["image", "video"] as MediaType[]).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setMediaType(t)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
                    mediaType === t ? "bg-accent text-bg" : "bg-soft/30 text-ink/70"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-2 rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              <input
                ref={fileInputRef}
                required
                type="file"
                accept={mediaType === "image" ? "image/*" : "video/*"}
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
                className="hidden"
              />
              <span className="font-semibold text-accent">
                {fileName ?? `Tap to choose a ${mediaType}`}
              </span>
              <span className="text-xs">We only use this file to run the check.</span>
            </label>
            <button
              type="submit"
              disabled={mediaBusy || !user || !fileName}
              className="self-start rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
            >
              {mediaBusy ? "Checking…" : "Check it"}
            </button>
          </form>

          {mediaError && (
            <p className="mt-6 rounded-xl bg-danger-soft p-4 text-sm font-semibold text-danger">{mediaError}</p>
          )}
        </>
      )}

      {tab === "phone" && (
        <>
          <form onSubmit={onSubmitPhone} className="mt-6 flex flex-col gap-4">
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. (555) 123-4567"
              className="rounded-xl border border-line px-4 py-3 text-sm focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={phoneBusy || !user}
              className="self-start rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
            >
              {phoneBusy ? "Checking…" : "Check it"}
            </button>
          </form>

          {phoneError && (
            <p className="mt-6 rounded-xl bg-danger-soft p-4 text-sm font-semibold text-danger">{phoneError}</p>
          )}

          {phoneResult && (
            <div className="mt-8 rounded-2xl border border-line/70 bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className="rounded-full px-4 py-1.5 text-sm font-bold"
                  style={{
                    backgroundColor: PHONE_RISK_STYLE[phoneResult.risk_level].bg,
                    color: PHONE_RISK_STYLE[phoneResult.risk_level].fg,
                  }}
                >
                  {PHONE_RISK_STYLE[phoneResult.risk_level].label}
                </span>
                <span className="text-sm font-semibold text-muted">{phoneResult.phone_number}</span>
              </div>
              <p className="mt-4 text-sm text-ink/75">
                Reported {phoneResult.report_count_30d.toLocaleString()} time
                {phoneResult.report_count_30d === 1 ? "" : "s"} in the last 30 days.
              </p>
              {phoneResult.common_label && (
                <p className="mt-2 text-sm font-semibold text-ink">
                  Commonly reported as: {phoneResult.common_label}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
