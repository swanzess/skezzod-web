"use client";

/**
 * Community Reporting (item 6) — submission form + public published feed.
 *
 * Public activation, 2026-12-22: every submission goes through a
 * pre-publish human review queue (Operations Center workspace 9) before
 * anyone else ever sees it — this page says so plainly rather than
 * implying an instant post. The published feed below the form is public
 * and unauthenticated (same reasoning as /intel), but submitting requires
 * sign-in, same as every other authenticated write in this app.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CommunityReportPublicView } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

const MIN_LENGTH = 10;
const MAX_LENGTH = 4000;

function label(s: string): string {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function SubmitForm() {
  const { user } = useAuth();
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = description.trim();
    if (trimmed.length < MIN_LENGTH) {
      setError(`Please share a few more details (at least ${MIN_LENGTH} characters).`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.submitCommunityReport(trimmed);
      setDescription("");
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't submit that report. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-line/70 bg-surface p-6 text-sm text-ink/80">
        <Link href="/signin" className="font-bold text-accent hover:underline">Sign in</Link> to submit a report —
        reports need an accountable submitter, same as every other write in NeriNest.
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-accent/40 bg-accent/10 p-6">
        <p className="font-display text-base font-bold text-ink">Report received</p>
        <p className="mt-1 text-sm text-ink/80">
          It&apos;s in the moderation queue now. A human reviews every report before anything is published —
          this one isn&apos;t live anywhere yet.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-4 rounded-full border border-line px-4 py-1.5 text-xs font-bold text-ink hover:border-accent"
        >
          Submit another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded-2xl border border-line/70 bg-surface p-6">
      <textarea
        required
        rows={5}
        maxLength={MAX_LENGTH}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What happened? Include what the scammer said or did, any names, numbers, or links used, and anything else that might help someone else recognize the same scam."
        className="rounded-xl border border-line px-4 py-3 text-sm focus:border-accent focus:outline-none"
      />
      <p className="text-xs text-muted">
        Personal information (emails, phone numbers, account numbers) is automatically redacted before anything
        is stored. Every report is reviewed by a human before it&apos;s ever published — none of this is
        posted automatically.
      </p>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="self-start rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
      >
        {busy ? "Submitting…" : "Submit report"}
      </button>
    </form>
  );
}

export default function CommunityReportsPage() {
  const [published, setPublished] = useState<CommunityReportPublicView[] | null>(null);
  const [feedError, setFeedError] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    try {
      const items = await api.getPublishedCommunityReports();
      setPublished(items);
    } catch (err) {
      setFeedError(err instanceof ApiError ? err.message : "Couldn't load published reports right now.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFeed();
  }, [loadFeed]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <PageHeading
        eyebrow="Community Reporting"
        title="Report a scam"
        description="Tell us about a scam you ran into — a human reviews every report, and approved ones help warn others. Nothing is published automatically."
      />

      <SubmitForm />

      <div className="mt-12">
        <p className="font-display text-lg font-bold text-ink">Recently published reports</p>
        <p className="mt-1 text-sm text-muted">Reviewed and approved by a human moderator — anonymized, never tied back to who submitted them.</p>

        <div className="mt-5 flex flex-col gap-3">
          {feedError && <p className="text-sm font-semibold text-danger">{feedError}</p>}
          {published === null && !feedError && <p className="text-sm text-muted">Loading…</p>}
          {published !== null && published.length === 0 && (
            <p className="text-sm text-muted">Nothing published yet — check back soon.</p>
          )}
          {published?.map((report) => (
            <div key={report.report_id} className="rounded-2xl border border-line/70 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent">
                  {label(report.category)}
                </span>
                {report.corroboration_count > 0 && (
                  <span className="rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-bold text-muted">
                    {report.corroboration_count} similar report{report.corroboration_count === 1 ? "" : "s"}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-ink/80">{report.redacted_description}</p>
              <p className="mt-2 text-xs text-muted">Published {report.published_at}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
