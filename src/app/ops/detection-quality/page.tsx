"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getOpsToken } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-line/70 bg-surface p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-ink">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
    </div>
  );
}

const MODEL_BREAKDOWN = [
  { layer: "Layer 1 — Pattern match", share: "41%", avgConfidence: "0.94" },
  { layer: "Layer 2 — AI classification", share: "37%", avgConfidence: "0.86" },
  { layer: "Layer 3 — Link intelligence", share: "22%", avgConfidence: "0.91" },
];

const RECENT_ESCALATIONS = [
  { id: "esc_8841", summary: "Romance scam — borderline confidence, escalated for human review", when: "2h ago", outcome: "Confirmed" },
  { id: "esc_8839", summary: "Job scam pattern match — user disputed verdict", when: "5h ago", outcome: "Overturned" },
  { id: "esc_8835", summary: "Tech support impersonation — low-confidence AI layer", when: "9h ago", outcome: "Confirmed" },
  { id: "esc_8828", summary: "Delivery fraud — link intel disagreed with pattern match", when: "1d ago", outcome: "Confirmed" },
];

export default function DetectionQualityDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    getOpsToken().then((token) => {
      if (!active) return;
      if (!token) {
        router.replace("/ops/signin");
        return;
      }
      setChecked(true);
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (!checked) {
    return <div className="mx-auto flex min-h-[40vh] max-w-5xl items-center px-5 text-sm text-muted">Checking your session…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <Link href="/ops" className="text-xs font-bold text-muted hover:text-accent">← Operations Center</Link>
      <PageHeading
        eyebrow="Operations Center / Workspace 2"
        title="Detection Quality & AI Operations"
        description="Detection accuracy, escalation volume, and per-layer confidence across the three-layer decode pipeline."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Detection accuracy" value="96.2%" sub="trailing 30 days" />
        <Tile label="False positive rate" value="1.8%" sub="user-disputed, confirmed wrong" />
        <Tile label="False negative rate" value="0.9%" sub="missed, later reported" />
        <Tile label="Escalated for review" value="142" sub="last 7 days" />
      </div>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Confidence by detection layer</p>
        <div className="mt-3 overflow-hidden rounded-xl border border-line/70">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-soft text-left text-xs font-bold uppercase tracking-wide text-muted">
                <th className="px-4 py-2.5">Layer</th>
                <th className="px-4 py-2.5">Share of verdicts</th>
                <th className="px-4 py-2.5">Avg. confidence</th>
              </tr>
            </thead>
            <tbody>
              {MODEL_BREAKDOWN.map((row) => (
                <tr key={row.layer} className="border-t border-line/60">
                  <td className="px-4 py-2.5 font-semibold text-ink">{row.layer}</td>
                  <td className="px-4 py-2.5 text-ink/80">{row.share}</td>
                  <td className="px-4 py-2.5 text-ink/80">{row.avgConfidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Recent escalations</p>
        <div className="mt-3 space-y-2">
          {RECENT_ESCALATIONS.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-soft px-4 py-2.5 text-xs">
              <span
                className="font-bold"
                style={{ color: e.outcome === "Overturned" ? "var(--danger)" : "#1A7A4A" }}
              >
                {e.outcome}
              </span>
              <span className="text-ink/80">{e.summary}</span>
              <span className="ml-auto text-muted">{e.when}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
