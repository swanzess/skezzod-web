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
  high: { bg: "#FDECEC", fg: "#B42318", label: "High risk" },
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
      <h1 className="font-display text-3xl font-bold text-nh-navy">Check it</h1>
      <p className="mt-2 text-sm text-nh-charcoal/60">
        Paste a suspicious message, upload a photo or video, or look up a phone number. We&apos;ll tell you what we
        see.
      </p>

      {!loading && !user && (
        <div className="mt-6 rounded-xl border border-nh-lavender bg-nh-lavender/20 p-4 text-sm text-nh-charcoal/80">
          <Link href="/signup" className="font-bold text-nh-navy">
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
              tab === t.id ? "bg-nh-navy text-white" : "bg-nh-lavender/30 text-nh-charcoal/70 hover:bg-nh-lavender/50"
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
              className="rounded-xl border border-nh-lavender px-4 py-3 text-sm focus:border-nh-navy focus:outline-none"
            />
            <button
              type="submit"
              disabled={msgBusy || !user}
              className="self-start rounded-full bg-nh-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-nh-navy/90 disabled:opacity-50"
            >
              {msgBusy ? "Checking…" : "Check it"}
            </button>
          </form>

          {msgError && (
            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{msgError}</p>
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
                    mediaType === t ? "bg-nh-navy text-white" : "bg-nh-lavender/30 text-nh-charcoal/70"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-2 rounded-xl border border-dashed border-nh-lavender px-4 py-8 text-center text-sm text-nh-charcoal/60">
              <input
                ref={fileInputRef}
                required
                type="file"
                accept={mediaType === "image" ? "image/*" : "video/*"}
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
                className="hidden"
              />
              <span className="font-semibold text-nh-navy">
                {fileName ?? `Tap to choose a ${mediaType}`}
              </span>
              <span className="text-xs">We only use this file to run the check.</span>
            </label>
            <button
              type="submit"
              disabled={mediaBusy || !user || !fileName}
              className="self-start rounded-full bg-nh-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-nh-navy/90 disabled:opacity-50"
            >
              {mediaBusy ? "Checking…" : "Check it"}
            </button>
          </form>

          {mediaError && (
            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{mediaError}</p>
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
              className="rounded-xl border border-nh-lavender px-4 py-3 text-sm focus:border-nh-navy focus:outline-none"
            />
            <button
              type="submit"
              disabled={phoneBusy || !user}
              className="self-start rounded-full bg-nh-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-nh-navy/90 disabled:opacity-50"
            >
              {phoneBusy ? "Checking…" : "Check it"}
            </button>
          </form>

          {phoneError && (
            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{phoneError}</p>
          )}

          {phoneResult && (
            <div className="mt-8 rounded-2xl border border-nh-lavender/70 bg-white p-6">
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
                <span className="text-sm font-semibold text-nh-charcoal/50">{phoneResult.phone_number}</span>
              </div>
              <p className="mt-4 text-sm text-nh-charcoal/75">
                Reported {phoneResult.report_count_30d.toLocaleString()} time
                {phoneResult.report_count_30d === 1 ? "" : "s"} in the last 30 days.
              </p>
              {phoneResult.common_label && (
                <p className="mt-2 text-sm font-semibold text-nh-charcoal">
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
