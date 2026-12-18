"use client";

import { useState } from "react";
import { api, ApiError, DecodeResponse, Verdict } from "@/lib/api";
import { getCheckerConfig } from "@/lib/checkerConfigs";
import { PageHeading } from "@/components/PageHeading";

const VERDICT_COLOR: Record<Verdict, string> = {
  SCAM: "var(--danger)",
  SUSPICIOUS: "#B45309",
  LEGIT: "#16A34A",
  UNKNOWN: "var(--muted)",
};

/**
 * Guided scam checkers (Milestone 3.1) — Job offer / Investment / Romance /
 * Marketplace. Each is a small structured form in front of the SAME
 * existing /decode endpoint the general Check tab uses: no new backend
 * logic, just a tailored intake that composes the answers into one text
 * block and shows the same verdict.
 */
export function GuidedCheckerClient({ slug }: { slug: string }) {
  const config = getCheckerConfig(slug);
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<DecodeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!config) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Unknown checker.</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.decode({ content: config.compose(values), input_type: "text" });
      setResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't check this right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <PageHeading eyebrow="Scam Checkers" title={config.title} description={config.intro} />

      {!result && (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {config.fields.map((f) => (
            <div key={f.id}>
              <label className="mb-1 block text-sm font-semibold text-ink">{f.label}</label>
              {f.multiline ? (
                <textarea
                  className="w-full rounded-xl border border-line bg-surface p-3 text-sm"
                  rows={5}
                  value={values[f.id] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
                />
              ) : (
                <input
                  className="w-full rounded-xl border border-line bg-surface p-3 text-sm"
                  value={values[f.id] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
                />
              )}
            </div>
          ))}
          {error && <p className="text-sm font-semibold text-danger">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-accent px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {loading ? "Checking…" : "Check this"}
          </button>
        </form>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-line p-5">
          <span
            className="rounded-full px-3 py-1 text-xs font-bold"
            style={{ color: VERDICT_COLOR[result.verdict], backgroundColor: `color-mix(in srgb, ${VERDICT_COLOR[result.verdict]} 12%, transparent)` }}
          >
            {result.verdict} · {Math.round(result.confidence * 100)}% confidence
          </span>
          <p className="mt-3 text-sm leading-relaxed text-ink">{result.summary}</p>
          <p className="mt-3 text-sm font-semibold text-ink">What to do: {result.action}</p>
          {result.flags.length > 0 && (
            <ul className="mt-3 list-disc pl-5 text-sm text-ink/80">
              {result.flags.map((flag, i) => <li key={i}>{flag}</li>)}
            </ul>
          )}
          <button
            onClick={() => { setResult(null); setValues({}); }}
            className="mt-4 text-sm font-semibold text-accent hover:underline"
          >
            Check another
          </button>
        </div>
      )}
    </div>
  );
}
