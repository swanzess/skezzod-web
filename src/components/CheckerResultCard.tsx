import { CheckerResult, CheckerRiskLevel } from "@/lib/api";

const RISK_STYLE: Record<CheckerRiskLevel, { bg: string; fg: string; label: string }> = {
  critical: { bg: "var(--danger-soft)", fg: "var(--danger)", label: "Critical risk" },
  high: { bg: "var(--danger-soft)", fg: "var(--danger)", label: "High risk" },
  moderate: { bg: "#FFF4E5", fg: "#B45309", label: "Worth a closer look" },
  low: { bg: "#EAF6EE", fg: "#1A7A4A", label: "Low risk" },
  very_low: { bg: "#EAF6EE", fg: "#1A7A4A", label: "No major concerns" },
};

const SEVERITY_DOT: Record<CheckerRiskLevel, string> = {
  critical: "var(--danger)",
  high: "var(--danger)",
  moderate: "#B45309",
  low: "#1A7A4A",
  very_low: "#1A7A4A",
};

/**
 * Shared rendering for every Advanced Check Center tool — mirrors the
 * backend's shared CheckerResult envelope. The envelope is generic so this
 * one component can render any checker, but the CONTENT inside it (the
 * headline, evidence labels/detail, recommendations) is always specific to
 * whichever checker produced it — never generic copy.
 */
export function CheckerResultCard({ result }: { result: CheckerResult }) {
  const style = RISK_STYLE[result.risk_level] ?? RISK_STYLE.low;

  return (
    <div className="rounded-2xl border border-line/70 bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className="rounded-full px-4 py-1.5 text-sm font-bold"
          style={{ backgroundColor: style.bg, color: style.fg }}
        >
          {style.label}
        </span>
        <span className="text-sm font-semibold text-muted">{result.display_name}</span>
      </div>

      <p className="mt-5 font-display text-xl font-bold text-accent">{result.headline}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink/75">{result.summary}</p>

      {result.evidence.length > 0 && (
        <div className="mt-5 space-y-3">
          {result.evidence.map((item, i) => (
            <div key={i} className="flex gap-3 rounded-xl bg-soft p-4">
              <span
                className="mt-1 h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: SEVERITY_DOT[item.severity] }}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-ink">{item.label}</p>
                <p className="mt-1 text-sm text-ink/70">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {result.recommendations.length > 0 && (
        <div className="mt-5 rounded-xl bg-soft p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">What to do</p>
          <ul className="mt-2 space-y-1.5">
            {result.recommendations.map((rec, i) => (
              <li key={i} className="text-sm font-semibold text-ink">
                • {rec}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.disclaimer && (
        <p className="mt-5 border-t border-line/60 pt-4 text-xs text-muted">{result.disclaimer}</p>
      )}
    </div>
  );
}
