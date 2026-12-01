"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DecodeMediaResponse } from "@/lib/api";

const VERDICT_STYLE: Record<DecodeMediaResponse["verdict"], { bg: string; fg: string; label: string }> = {
  LIKELY_ALTERED: { bg: "var(--danger-soft)", fg: "var(--danger)", label: "Likely altered" },
  LIKELY_AUTHENTIC: { bg: "#EAF6EE", fg: "#1A7A4A", label: "Likely authentic" },
  INCONCLUSIVE: { bg: "#F1F1F4", fg: "#51525C", label: "Inconclusive" },
};

function readSavedVerdict(): DecodeMediaResponse | null {
  try {
    const raw = window.sessionStorage.getItem("nh.lastMediaVerdict");
    return raw ? (JSON.parse(raw) as DecodeMediaResponse) : null;
  } catch {
    return null;
  }
}

export default function DeepfakeVerdictPage() {
  const [result, setResult] = useState<DecodeMediaResponse | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Reading the just-saved verdict on mount is a legitimate effect (reading
    // sessionStorage, an external system) — see the same pattern and
    // reasoning in AuthContext's session-load effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setResult(readSavedVerdict());
    setReady(true);
  }, []);

  if (!ready) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="font-display text-3xl font-bold text-accent">No check to show</h1>
        <p className="mt-2 text-sm text-muted">
          We couldn&apos;t find a recent photo/video check. Run one first.
        </p>
        <Link href="/check" className="mt-6 inline-block text-sm font-semibold text-accent">
          ← Back to Check it
        </Link>
      </div>
    );
  }

  const style = VERDICT_STYLE[result.verdict] ?? VERDICT_STYLE.INCONCLUSIVE;

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <span className="rounded-full bg-[#FFF4E5] px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[#B45309]">
        Preliminary check — beta
      </span>
      <h1 className="mt-4 font-display text-3xl font-bold text-accent">Photo/video check result</h1>

      <div className="mt-8 rounded-2xl border border-line/70 bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className="rounded-full px-4 py-1.5 text-sm font-bold"
            style={{ backgroundColor: style.bg, color: style.fg }}
          >
            {style.label}
          </span>
          <span className="text-sm font-semibold text-muted">
            {Math.round(result.confidence_pct)}% confidence
          </span>
        </div>

        {result.flagged_artifacts.length > 0 && (
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">What looked off</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {result.flagged_artifacts.map((flag) => (
                <span
                  key={flag}
                  className="rounded-full bg-soft/40 px-3 py-1 text-xs font-semibold text-ink/70"
                >
                  {flag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 rounded-xl bg-soft p-4 text-sm leading-relaxed text-ink/80">
          {result.disclaimer}
        </div>

        <p className="mt-4 text-xs text-muted">Model version: {result.model_version}</p>
      </div>

      <div className="mt-8 rounded-2xl border border-accent/20 bg-accent/5 p-6">
        <p className="font-display text-lg font-bold text-accent">Not sure who you&apos;re really talking to?</p>
        <p className="mt-2 text-sm text-ink/70">
          If this came with an urgent request from someone claiming to be family, confirm it&apos;s really them
          before you do anything else.
        </p>
        <Link
          href="/code-word-check"
          className="mt-4 inline-block rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90"
        >
          Run a family code word check →
        </Link>
      </div>

      <Link href="/check" className="mt-8 inline-block text-sm font-semibold text-accent">
        ← Check something else
      </Link>
    </div>
  );
}
