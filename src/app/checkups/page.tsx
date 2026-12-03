"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckupGuideSummary } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { EnhancementTile } from "@/components/EnhancementTile";

/**
 * Device/account security checkups + Passkey readiness — picker hub.
 *
 * Same auth posture as NeriNest Verify: an ordinary signed-in toolkit page
 * (no "free, no registration barrier" requirement here), same redirect
 * pattern as /check-center and /verify.
 */
export default function CheckupsHubPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [guides, setGuides] = useState<CheckupGuideSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await api.listCheckupGuides();
        if (!cancelled) setGuides(list);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load checkups right now. Please try again.");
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
        title="Security checkups"
        description="Advisory checklists for your devices and accounts — not a live scan. Check items off yourself as you go; it's saved to your account."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !guides && <p className="text-sm text-muted">Loading…</p>}

      {guides && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {guides.map((g) => (
            <EnhancementTile
              key={g.guide_id}
              href={`/checkups/${g.guide_id}`}
              eyebrow="Checkup"
              title={g.title}
              description={g.summary}
            />
          ))}
        </div>
      )}
    </div>
  );
}
