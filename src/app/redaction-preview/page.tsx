"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, RedactionFinding } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

const FINDING_LABELS: Record<string, string> = {
  email: "email address",
  ssn_like: "social-security-style number",
  card_like: "long card-like number",
  ip_address: "IP address",
  phone: "phone number",
};

function findingLabel(f: RedactionFinding): string {
  const noun = FINDING_LABELS[f.kind] ?? f.kind;
  return `${f.count} ${noun}${f.count === 1 ? "" : "s"}`;
}

/**
 * Sensitive-information redaction preview (item G). Ordinary auth-gated
 * toolkit page, same posture as Verify/Guide/Checkups — no "free, no
 * registration barrier" requirement for this item.
 *
 * Deliberately simple and stateless on this side too: nothing typed here
 * is saved anywhere, not even in this page (there's no draft-recovery
 * localStorage use) — closing the tab discards it, exactly like the
 * backend never persisting it either.
 */
export default function RedactionPreviewPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [text, setText] = useState("");
  const [redactedText, setRedactedText] = useState<string | null>(null);
  const [findings, setFindings] = useState<RedactionFinding[]>([]);
  const [disclaimer, setDisclaimer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/signin");
  }, [authLoading, user, router]);

  async function handlePreview(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setError(null);
    try {
      const resp = await api.previewRedaction(trimmed);
      setRedactedText(resp.redacted_text);
      setFindings(resp.findings);
      setDisclaimer(resp.disclaimer);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't check that text right now. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  function handleClear() {
    setText("");
    setRedactedText(null);
    setFindings([]);
    setError(null);
  }

  if (authLoading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / next generation"
        title="Redaction preview"
        description="Paste in text you're about to share somewhere else and get a quick look at what it might be exposing, before you send it."
      />

      <form onSubmit={handlePreview} className="flex flex-col gap-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste or type the text you're about to share…"
          rows={8}
          disabled={busy}
          className="w-full resize-y rounded-2xl border border-line px-4 py-3 text-sm text-ink outline-none focus:border-accent disabled:opacity-60"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={busy || !text.trim()}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Checking…" : "Check this text"}
          </button>
          {(redactedText !== null || text) && (
            <button
              type="button"
              onClick={handleClear}
              disabled={busy}
              className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink disabled:opacity-50"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      {redactedText !== null && !error && (
        <div className="mt-6 flex flex-col gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              What we found
            </p>
            {findings.length === 0 ? (
              <p className="mt-2 text-sm text-ink/80">
                Nothing matched the patterns this preview looks for.
              </p>
            ) : (
              <ul className="mt-2 flex flex-wrap gap-2">
                {findings.map((f) => (
                  <li
                    key={f.kind}
                    className="rounded-full border border-line px-3 py-1.5 text-sm text-ink"
                  >
                    {findingLabel(f)}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              Redacted preview
            </p>
            <pre className="mt-2 whitespace-pre-wrap break-words rounded-2xl border border-line/70 bg-soft px-4 py-3 text-sm leading-relaxed text-ink">
              {redactedText}
            </pre>
          </div>
        </div>
      )}

      {disclaimer && (
        <div className="mt-6 rounded-2xl bg-soft p-4 text-sm leading-relaxed text-ink">
          {disclaimer}
        </div>
      )}
    </div>
  );
}
