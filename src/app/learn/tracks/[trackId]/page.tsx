import { LearningTrackClient } from "./LearningTrackClient";

// Static export ("output: export" in next.config.ts) needs
// generateStaticParams() for a dynamic segment — same fix as
// /verify/[guideId] and /safety-assist/[scenarioId]. Track content itself
// is served live from skezzod-api (app/learn/tracks_data.py); this list is
// just the 5 track_ids, kept here only so Next.js can build a static shell
// for each one.
const TRACK_IDS = ["ai-literacy", "foundations", "senior-academy", "stories", "psychology"];

export function generateStaticParams() {
  return TRACK_IDS.map((trackId) => ({ trackId }));
}

export default async function LearningTrackPage({
  params,
}: {
  params: Promise<{ trackId: string }>;
}) {
  const { trackId } = await params;
  return <LearningTrackClient trackId={trackId} />;
}
