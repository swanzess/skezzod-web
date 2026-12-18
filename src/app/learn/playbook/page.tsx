"use client";

import { useEffect, useState } from "react";
import { api, PlaybookEntry } from "@/lib/api";
import { ListenAndSaveControls } from "@/components/ListenAndSaveControls";

const CATEGORIES = ["All", "Financial", "Government", "AI-Powered", "Social", "Tech"] as const;

const SEVERITY_STYLE: Record<string, { bg: string; fg: string }> = {
  critical: { bg: "var(--danger-soft)", fg: "var(--danger)" },
  high: { bg: "#FFF4E5", fg: "#B45309" },
  medium: { bg: "var(--soft)", fg: "var(--accent)" },
};

export default function ScamPlaybookPage() {
  const [entries, setEntries] = useState<PlaybookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getPlaybook();
        if (cancelled) return;
        setEntries(res);
        setError(false);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = entries.filter((s) => {
    const catMatch = category === "All" || s.category === category;
    const q = search.trim().toLowerCase();
    const searchMatch = !q || s.name.toLowerCase().includes(q) || s.hook.toLowerCase().includes(q);
    return catMatch && searchMatch;
  });

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">Scam Playbook</h1>
      <p className="mt-1 text-sm text-muted">How every major scam works — inside the attacker&apos;s mind.</p>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search scam types…"
        className="mt-6 w-full rounded-xl border border-line/70 bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              category === c ? "bg-accent text-bg" : "bg-soft/30 text-ink/70 hover:bg-soft/50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <p className="mt-10 text-sm text-muted">Loading…</p>}

      {!loading && error && (
        <p className="mt-10 text-sm text-muted">Couldn&apos;t load the playbook right now. Try again shortly.</p>
      )}

      {!loading && !error && (
        <div className="mt-8 space-y-4">
          {filtered.length === 0 && (
            <p className="text-sm text-muted">No scam types match that search.</p>
          )}

          {filtered.map((scam) => {
            const isOpen = expanded === scam.id;
            const severity = SEVERITY_STYLE[scam.severity] ?? SEVERITY_STYLE.medium;
            return (
              <div key={scam.id} className="rounded-2xl border border-line/70 p-6">
                <button
                  onClick={() => setExpanded(isOpen ? null : scam.id)}
                  className="flex w-full items-start gap-4 text-left"
                >
                  <span className="text-2xl">{scam.icon}</span>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-lg font-bold text-ink">{scam.name}</p>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                        style={{ backgroundColor: severity.bg, color: severity.fg }}
                      >
                        {scam.severity}
                      </span>
                      {scam.auto_generated && (
                        <span className="rounded-full bg-soft px-2.5 py-0.5 text-xs font-bold text-accent">
                          New — seen in recent reports
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted">{scam.hook}</p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
                      {scam.victims_2026 ? (
                        <span>
                          <span className="font-bold text-ink">{scam.victims_2026}</span> victims 2026
                        </span>
                      ) : (
                        <span className="italic">Stats pending next annual report</span>
                      )}
                      {scam.avg_loss && (
                        <span>
                          <span className="font-bold text-danger">{scam.avg_loss}</span> avg loss
                        </span>
                      )}
                      <span className="font-bold uppercase tracking-wide text-accent">{scam.category}</span>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-muted">{isOpen ? "↑" : "↓"}</span>
                </button>

                {isOpen && (
                  <div className="mt-5 space-y-5 border-t border-line/60 pt-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-muted">How it starts</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink/80">{scam.how_it_starts}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-muted">Psychological hook</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink/80">{scam.psychological_hook}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-danger">Red flags</p>
                      <ul className="mt-2 space-y-1.5">
                        {scam.red_flags.map((flag) => (
                          <li key={flag} className="flex gap-2 text-sm text-ink/80">
                            <span className="text-danger">⚑</span>
                            <span>{flag}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl bg-soft p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-accent">What to do</p>
                      <p className="mt-1 text-sm font-semibold text-ink">{scam.what_to_do}</p>
                    </div>
                    {scam.variants.length > 0 && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-muted">Known variants</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {scam.variants.map((v) => (
                            <span key={v} className="rounded-full bg-soft/60 px-3 py-1 text-xs font-semibold text-ink/70">
                              {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <ListenAndSaveControls
                      text={[
                        scam.name,
                        scam.hook,
                        "How it starts:",
                        scam.how_it_starts,
                        "Psychological hook:",
                        scam.psychological_hook,
                        "Red flags:",
                        ...scam.red_flags,
                        "What to do:",
                        scam.what_to_do,
                      ].join("\n\n")}
                      filename={`${scam.id}.txt`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
