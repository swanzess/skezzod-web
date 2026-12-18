import { CHECKER_CONFIGS } from "@/lib/checkerConfigs";
import { GuidedCheckerClient } from "./GuidedCheckerClient";

export function generateStaticParams() {
  return CHECKER_CONFIGS.map((c) => ({ type: c.slug }));
}

export default async function GuidedCheckerPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  return <GuidedCheckerClient slug={type} />;
}
