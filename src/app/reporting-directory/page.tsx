"use client";

import { useEffect, useState } from "react";
import { api, ApiError, ReportingDirectoryResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

/**
 * NeriNest Reporting & Contacts directory — Phase 2, Milestone 2.1.
 *
 * Consolidates three near-duplicate "Ultimate" mockup pages (Official
 * reporting center, Official contact directory, Human assistance
 * directory) into one real, fact-checked feature. Deliberately public, same
 * reasoning as Safety Assist/Privacy Receipt/Trust Center — someone in the
 * middle of (or right after) a scam needs this before signing up for
 * anything.
 */
export default function ReportingDirectoryPage() {
  const [data, setData] = useState<ReportingDirectoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getReportingDirectory();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load the directory right now. Please try again.");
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
        title="Reporting & Contacts"
        description="Where to report a scam, get free help, or protect your credit afterward — real organizations, checked against their own sites."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && (
        <div className="space-y-6">
          {data.categories.map((cat) => (
            <div key={cat.category} className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="font-display text-lg font-bold text-ink">{cat.title}</h2>
              <p className="mt-1 text-sm text-muted">{cat.description}</p>

              <div className="mt-4 space-y-4">
                {cat.contacts.map((contact) => (
                  <div key={contact.contact_id} className="rounded-xl bg-brand-soft p-4">
                    <p className="font-semibold text-ink">{contact.name}</p>
                    <p className="mt-0.5 text-sm text-ink">{contact.description}</p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      {contact.phone && (
                        <a href={`tel:${contact.phone.replace(/-/g, "")}`} className="font-semibold text-accent hover:underline">
                          {contact.phone}
                        </a>
                      )}
                      {contact.url && (
                        <a href={contact.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">
                          {contact.url_label ?? "Visit site"}
                        </a>
                      )}
                    </div>

                    {contact.phone_hours && <p className="mt-1 text-xs text-muted">Hours: {contact.phone_hours}</p>}
                    {contact.tty && <p className="text-xs text-muted">TTY: {contact.tty}</p>}
                    {contact.note && <p className="mt-1 text-xs italic text-muted">{contact.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <p className="text-xs text-muted">{data.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
