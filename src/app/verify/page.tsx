"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, VerifyGuideSummary } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { EnhancementTile } from "@/components/EnhancementTile";

/**
 * NeriNest Verify — picker hub.
 *
 * Unlike Safety Assist, item A carries no "free, no registration barrier"
 * requirement, so this is an ordinary auth-gated toolkit page (same
 * redirect pattern as /check-center).
 */
export default function VerifyHubPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [guides, setGuides] = useState<VerifyGuideSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await api.listVerifyGuides();
        if (!cancelled) setGuides(list);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load Verify right now. Please try again.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / next generation"
        title="NeriNest Verify"
        description="A guided checklist for verifying something yourself, pointing you to the real official source — not a NeriNest verdict."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !guides && <p className="text-sm text-muted">Loading…</p>}

      {guides && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {guides.map((g) => (
            <EnhancementTile
              key={g.guide_id}
              href={`/verify/${g.guide_id}`}
              eyebrow="Verify"
              title={g.title}
              description={g.situation}
            />
          ))}
        </div>
      )}
    </div>
  );
}
