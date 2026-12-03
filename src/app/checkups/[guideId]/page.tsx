import { CheckupGuideClient } from "./CheckupGuideClient";

// Static export ("output: export" in next.config.ts) needs
// generateStaticParams() for a dynamic segment — same fix as /verify/[guideId]
// and /safety-assist/[scenarioId]. Guide content itself is served live from
// skezzod-api (app/checkups/content.py); this list is just the 6 guide_ids,
// kept here only so Next.js can build a static shell for each one.
const GUIDE_IDS = [
  "device_safety_checkup",
  "privacy_checkup",
  "remote_access_safety",
  "seasonal_travel_safety",
  "subscription_trap_guide",
  "passkey_readiness",
];

export function generateStaticParams() {
  return GUIDE_IDS.map((guideId) => ({ guideId }));
}

export default async function CheckupGuidePage({
  params,
}: {
  params: Promise<{ guideId: string }>;
}) {
  const { guideId } = await params;
  return <CheckupGuideClient guideId={guideId} />;
}
