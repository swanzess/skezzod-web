"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ApiError, TrustCenterResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

/**
 * Trust Center — item G, Milestone 1.11.
 *
 * Public, same reasoning as Privacy Receipt (item 3): trust/transparency
 * content belongs in front of a signup wall, not behind one.
 */
export default function TrustCenterPage() {
  const [data, setData] = useState<TrustCenterResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getTrustCenter();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Couldn't load the Trust Center right now.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="Trust Center"
        title="How NeriNest actually works"
        description="Plain-language answers about detection, data, and what we don't claim — not marketing copy."
      />

      <div className="mb-6 flex flex-wrap gap-3 text-sm font-semibold">
        <Link href="/trust-center/service-status" className="rounded-full border border-line px-4 py-2 text-ink hover:border-accent hover:text-accent">
          Service status
        </Link>
        <Link href="/trust-center/roadmap" className="rounded-full border border-line px-4 py-2 text-ink hover:border-accent hover:text-accent">
          Development roadmap
        </Link>
        <Link href="/trust-center/glossary" className="rounded-full border border-line px-4 py-2 text-ink hover:border-accent hover:text-accent">
          Safety glossary
        </Link>
      </div>

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && (
        <div className="space-y-4">
          {data.sections.map((section) => (
            <div key={section.section_id} className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="font-display text-lg font-bold text-ink">{section.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink">{section.body}</p>
              {section.related_internal_route && (
                <Link href={section.related_internal_route} className="mt-2 inline-block text-sm font-semibold text-accent hover:underline">
                  See the Privacy Receipt →
                </Link>
              )}
            </div>
          ))}
          <p className="text-xs text-muted">{data.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
