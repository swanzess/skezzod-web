import { SafetyAssistScenarioClient } from "./SafetyAssistScenarioClient";

// This site is a static export ("output: export" in next.config.ts — see
// that file's comment), so a dynamic segment needs generateStaticParams()
// to know which pages to pre-render. The actual scenario content is served
// live from skezzod-api (app/safety_assist/content.py) — this list is just
// the 10 scenario_ids themselves, which rarely change, kept here only so
// Next.js can build a static shell for each one. If a scenario is ever
// added, renamed, or removed on the backend, update this list to match.
const SCENARIO_IDS = [
  "active_call_pressure",
  "gift_card_wire_pressure",
  "already_sent_money",
  "clicked_suspicious_link",
  "shared_password_or_code",
  "family_emergency_call",
  "lockout_threat",
  "government_threat",
  "remote_access_concern",
  "not_sure_decide_now",
];

export function generateStaticParams() {
  return SCENARIO_IDS.map((scenarioId) => ({ scenarioId }));
}

export default async function SafetyAssistScenarioPage({
  params,
}: {
  params: Promise<{ scenarioId: string }>;
}) {
  const { scenarioId } = await params;
  return <SafetyAssistScenarioClient scenarioId={scenarioId} />;
}
