"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DecodeMediaResponse } from "@/lib/api";

const VERDICT_STYLE: Record<DecodeMediaResponse["verdict"], { bg: string; fg: string; label: string }> = {
  LIKELY_ALTERED: { bg: "#FDECEC", fg: "#B42318", label: "Likely altered" },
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
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-nh-charcoal/50">Loading…</div>;
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="font-display text-3xl font-bold text-nh-navy">No check to show</h1>
        <p className="mt-2 text-sm text-nh-charcoal/60">
          We couldn&apos;t find a recent photo/video check. Run one first.
        </p>
        <Link href="/check" className="mt-6 inline-block text-sm font-semibold text-nh-navy">
          ← Back to Check it
        </Link>
      </div>
    );
  }

  const style = VERDICT_STYLE[result.verdict] ?? VERDICT_STYLE.INCONCLUSIVE;

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <span className="rounded-full bg-nh-gold/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[#B45309]">
        Preliminary check — beta
      </span>
      <h1 className="mt-4 font-display text-3xl font-bold text-nh-navy">Photo/video check result</h1>

      <div className="mt-8 rounded-2xl border border-nh-lavender/70 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className="rounded-full px-4 py-1.5 text-sm font-bold"
            style={{ backgroundColor: style.bg, color: style.fg }}
          >
            {style.label}
          </span>
          <span className="text-sm font-semibold text-nh-charcoal/50">
            {Math.round(result.confidence_pct)}% confidence
          </span>
        </div>

        {result.flagged_artifacts.length > 0 && (
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wide text-nh-charcoal/50">What looked off</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {result.flagged_artifacts.map((flag) => (
                <span
                  key={flag}
                  className="rounded-full bg-nh-lavender/40 px-3 py-1 text-xs font-semibold text-nh-charcoal/70"
                >
                  {flag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 rounded-xl bg-nh-cream p-4 text-sm leading-relaxed text-nh-charcoal/80">
          {result.disclaimer}
        </div>

        <p className="mt-4 text-xs text-nh-charcoal/40">Model version: {result.model_version}</p>
      </div>

      <div className="mt-8 rounded-2xl border border-nh-navy/20 bg-nh-navy/5 p-6">
        <p className="font-display text-lg font-bold text-nh-navy">Not sure who you&apos;re really talking to?</p>
        <p className="mt-2 text-sm text-nh-charcoal/70">
          If this came with an urgent request from someone claiming to be family, confirm it&apos;s really them
          before you do anything else.
        </p>
        <Link
          href="/code-word-check"
          className="mt-4 inline-block rounded-full bg-nh-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-nh-navy/90"
        >
          Run a family code word check →
        </Link>
      </div>

      <Link href="/check" className="mt-8 inline-block text-sm font-semibold text-nh-navy">
        ← Check something else
      </Link>
    </div>
  );
}
