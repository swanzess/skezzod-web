"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckerResult } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { CheckerResultCard } from "@/components/CheckerResultCard";

const MAX_BYTES = 100 * 1024 * 1024; // mirrors the backend's cap (Modulate's own batch-file limit)

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export default function VoiceDeepfakePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<CheckerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setError(null);
    setResult(null);
    if (f && f.size > MAX_BYTES) {
      setFile(null);
      setError("This tool checks audio clips up to about 100 MB. Please choose a shorter clip.");
      return;
    }
    setFile(f);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const buffer = await file.arrayBuffer();
      const content_base64 = arrayBufferToBase64(buffer);
      const res = await api.checkVoiceDeepfake({
        filename: file.name,
        declared_content_type: file.type || undefined,
        content_base64,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="Check Center"
        title="Voice/Deepfake Analysis"
        description="Check a voice clip — a voicemail, a recorded call, an audio message — for signs it was AI-generated or cloned, using a third-party voice-analysis model."
      />

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line/70 bg-surface p-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Audio clip to check</label>
          <input
            ref={inputRef}
            type="file"
            accept="audio/*"
            onChange={onFileChange}
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-bg"
          />
          {file && (
            <p className="mt-1.5 text-xs text-muted">
              {file.name} — {(file.size / 1024).toFixed(1)} KB
            </p>
          )}
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy || !file}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Check this clip"}
        </button>
      </form>

      {result && (
        <div className="mt-6">
          <CheckerResultCard result={result} />
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-line/70 bg-surface p-5 text-xs leading-relaxed text-muted">
        This sends your clip to a third-party voice-analysis model and reports its verdict — it never proves a
        voice is real or fake with certainty, only flags a probability. Treat any flagged clip as one more reason
        to verify the person through a separate, trusted channel before acting on anything it asks you to do.
      </div>
    </div>
  );
}
