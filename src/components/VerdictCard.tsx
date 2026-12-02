import Link from "next/link";
import { DecodeResponse, ManipulationDimension } from "@/lib/api";

const VERDICT_STYLE: Record<DecodeResponse["verdict"], { bg: string; fg: string; label: string }> = {
  SCAM: { bg: "var(--danger-soft)", fg: "var(--danger)", label: "Likely a scam" },
  SUSPICIOUS: { bg: "#FFF4E5", fg: "#B45309", label: "Suspicious" },
  LEGIT: { bg: "#EAF6EE", fg: "#1A7A4A", label: "Looks legitimate" },
  UNKNOWN: { bg: "#F1F1F4", fg: "#51525C", label: "Not enough to go on" },
};

const MANIPULATION_LABELS: Record<ManipulationDimension, string> = {
  fear_induction: "Fear",
  artificial_urgency: "Urgency",
  false_authority: "Authority",
  manufactured_scarcity: "Scarcity",
  trust_exploitation: "Trust",
  isolation_tactics: "Isolation",
};

function dimensionColor(score: number) {
  if (score >= 70) return "var(--danger)";
  if (score >= 40) return "#B45309";
  return "#1A7A4A";
}

export function VerdictCard({ result }: { result: DecodeResponse }) {
  const style = VERDICT_STYLE[result.verdict] ?? VERDICT_STYLE.UNKNOWN;

  return (
    <div className="rounded-2xl border border-line/70 bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className="rounded-full px-4 py-1.5 text-sm font-bold"
          style={{ backgroundColor: style.bg, color: style.fg }}
        >
          {style.label}
        </span>
        <span className="text-sm font-semibold text-muted">
          {Math.round(result.confidence * 100)}% confidence
        </span>
      </div>

      <p className="mt-5 font-display text-xl font-bold text-accent">{result.summary}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink/75">{result.insight}</p>

      {result.manipulation_score && (
        <div className="mt-5 rounded-xl bg-soft p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">🎯 Manipulation score</p>
            <p
              className="font-mono text-sm font-bold"
              style={{ color: dimensionColor(result.manipulation_score.overall) }}
            >
              {result.manipulation_score.overall}/100
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(MANIPULATION_LABELS) as ManipulationDimension[])
              .map((key) => ({
                key,
                label: MANIPULATION_LABELS[key],
                score: result.manipulation_score![key] as number,
              }))
              .sort((a, b) => b.score - a.score)
              .map(({ key, label, score }) => {
                const isDominant = key === result.manipulation_score!.dominant_tactic;
                const color = dimensionColor(score);
                return (
                  <span
                    key={key}
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      color,
                      backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
                      border: `1px solid ${isDominant ? color : "transparent"}`,
                    }}
                  >
                    {label} {score}
                  </span>
                );
              })}
          </div>
          <p className="mt-3 text-sm text-ink/70">{result.manipulation_score.interpretation}</p>
        </div>
      )}

      {result.action && (
        <div className="mt-5 rounded-xl bg-soft p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">What to do</p>
          <p className="mt-1 text-sm font-semibold text-ink">{result.action}</p>
        </div>
      )}

      {result.flags?.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {result.flags.map((flag) => (
            <span key={flag} className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-ink/70">
              {flag}
            </span>
          ))}
        </div>
      )}

      {result.link_intel?.url_found && (
        <div className="mt-5 border-t border-line/60 pt-4 text-sm text-ink/70">
          <p className="font-bold text-ink">Link check</p>
          <ul className="mt-2 space-y-1">
            {result.link_intel.domain && <li>Domain: {result.link_intel.domain}</li>}
            <li>SSL: {result.link_intel.has_ssl ? "Yes" : "No"}</li>
            <li>On a known blacklist: {result.link_intel.is_blacklisted ? "Yes" : "No"}</li>
            {result.link_intel.is_typosquat && <li>Looks like a typosquat of a real domain</li>}
          </ul>
        </div>
      )}

      {result.community_matches > 0 && (
        <p className="mt-5 text-xs text-muted">
          Matched {result.community_matches} similar report{result.community_matches === 1 ? "" : "s"} from the community.
        </p>
      )}

      {result.recovery_available && (
        <Link
          href={`/check/recovery-guide?category=${encodeURIComponent(result.category)}`}
          className="mt-5 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90"
        >
          🛟 Recovery guide — what to do next
        </Link>
      )}
    </div>
  );
}
