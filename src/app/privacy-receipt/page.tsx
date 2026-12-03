"use client";

import { useEffect, useState } from "react";
import { api, ApiError, PrivacyReceiptResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

/**
 * NeriNest Privacy Receipt — item 3, Milestone 1.8.
 *
 * Deliberately public: no auth redirect, same reasoning as Safety Assist
 * (item 4) even though item 3 itself doesn't require it — a data-practices
 * page belongs in front of a signup wall, the way a privacy policy does, so
 * someone can read it before deciding whether to make an account at all.
 *
 * Built from the Milestone 1.5 data-flow audit, served as structured
 * content from GET /api/v1/privacy-receipt rather than hard-coded here, so
 * the backend and this page can never drift out of sync.
 */
export default function PrivacyReceiptPage() {
  const [data, setData] = useState<PrivacyReceiptResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getPrivacyReceipt();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load the Privacy Receipt right now. Please try again.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / proposed"
        title="Privacy Receipt"
        description="What actually happens to your data in NeriNest, feature by feature — written from a direct review of the code, not a legal template."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-brand-soft p-4 text-sm leading-relaxed text-ink">
            <p className="mb-2 font-semibold">About AI analysis and training data</p>
            <p>{data.training_data_stance}</p>
          </div>

          <div className="rounded-2xl bg-brand-soft p-4 text-sm leading-relaxed text-ink">
            <p className="mb-2 font-semibold">When you delete your account</p>
            <p>{data.account_deletion_note}</p>
          </div>

          <div className="space-y-4">
            {data.categories.map((cat) => (
              <div key={cat.key} className="rounded-2xl border border-line bg-surface p-5">
                <h2 className="font-display text-lg font-bold text-ink">{cat.label}</h2>
                <dl className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink">
                  <div>
                    <dt className="font-semibold text-muted">What&apos;s submitted</dt>
                    <dd>{cat.what_is_submitted}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-muted">Sensitive-info handling</dt>
                    <dd>{cat.redaction}</dd>
                  </div>
                  {cat.external_services.length > 0 && (
                    <div>
                      <dt className="font-semibold text-muted">External services touched</dt>
                      <dd>{cat.external_services.join(", ")}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-semibold text-muted">Retention</dt>
                    <dd>{cat.retention}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-muted">Deletion</dt>
                    <dd>{cat.deletion}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted">
            Last reviewed {data.last_reviewed}. {data.disclaimer}
          </p>
        </div>
      )}
    </div>
  );
}
