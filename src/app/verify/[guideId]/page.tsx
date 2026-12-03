import { VerifyGuideClient } from "./VerifyGuideClient";

// Static export ("output: export" in next.config.ts) needs
// generateStaticParams() for a dynamic segment — same fix as
// /safety-assist/[scenarioId]. Guide content itself is served live from
// skezzod-api (app/verify/content.py); this list is just the 6 guide_ids,
// kept here only so Next.js can build a static shell for each one.
const GUIDE_IDS = [
  "verify_a_business",
  "verify_a_charity",
  "verify_government_contact",
  "verify_a_job_offer",
  "verify_a_caller_or_contact",
  "verify_a_website_or_storefront",
];

export function generateStaticParams() {
  return GUIDE_IDS.map((guideId) => ({ guideId }));
}

export default async function VerifyGuidePage({
  params,
}: {
  params: Promise<{ guideId: string }>;
}) {
  const { guideId } = await params;
  return <VerifyGuideClient guideId={guideId} />;
}
