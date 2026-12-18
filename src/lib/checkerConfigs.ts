// Guided checkers (Milestone 3.1) — each is a thin, structured intake in
// front of the SAME existing /decode endpoint used by the general Check
// tab (api.decode()). No new backend logic: each config just composes the
// user's answers into one text block and submits it like any other
// message check, then shows the same DecodeResponse verdict.

export interface CheckerField {
  id: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
}

export interface CheckerConfig {
  slug: string;
  title: string;
  intro: string;
  fields: CheckerField[];
  compose: (values: Record<string, string>) => string;
}

export const CHECKER_CONFIGS: CheckerConfig[] = [
  {
    slug: "job-offer",
    title: "Job Offer Checker",
    intro: "Got a job offer that feels off? Answer a few questions and we'll check it the same way we check any suspicious message.",
    fields: [
      { id: "company", label: "Company / recruiter name" },
      { id: "contact_method", label: "How did they contact you?" },
      { id: "pay", label: "Pay or compensation offered" },
      { id: "details", label: "Paste the offer, job posting, or message", multiline: true },
    ],
    compose: (v) =>
      `I received a job offer. Company/recruiter: ${v.company || "not given"}. Contacted via: ${v.contact_method || "not given"}. Pay offered: ${v.pay || "not given"}.\n\nFull details:\n${v.details || ""}`,
  },
  {
    slug: "investment",
    title: "Investment Checker",
    intro: "Thinking about an investment opportunity? Describe it and we'll check it for common investment-scam patterns.",
    fields: [
      { id: "platform", label: "Platform, app, or person involved" },
      { id: "promised_return", label: "Promised return or guarantee" },
      { id: "details", label: "Paste the pitch, message, or website text", multiline: true },
    ],
    compose: (v) =>
      `I'm considering an investment. Platform/person: ${v.platform || "not given"}. Promised return: ${v.promised_return || "not given"}.\n\nFull details:\n${v.details || ""}`,
  },
  {
    slug: "romance",
    title: "Romance Checker",
    intro: "Something feel off about someone you're talking to online? Describe the relationship and we'll check for common romance-scam patterns.",
    fields: [
      { id: "how_met", label: "How did you meet?" },
      { id: "money_requested", label: "Have they asked for money, gift cards, or crypto?" },
      { id: "details", label: "Paste their messages or describe the situation", multiline: true },
    ],
    compose: (v) =>
      `I'm talking to someone online. How we met: ${v.how_met || "not given"}. Money/gift cards requested: ${v.money_requested || "not given"}.\n\nFull details:\n${v.details || ""}`,
  },
  {
    slug: "marketplace",
    title: "Marketplace Checker",
    intro: "Buying or selling something online? Describe the listing or buyer/seller and we'll check it for common marketplace-scam patterns.",
    fields: [
      { id: "listing_url", label: "Listing URL (if any)" },
      { id: "payment_method", label: "Requested payment method" },
      { id: "details", label: "Paste the listing or messages", multiline: true },
    ],
    compose: (v) =>
      `I'm buying/selling on a marketplace. Listing URL: ${v.listing_url || "not given"}. Requested payment method: ${v.payment_method || "not given"}.\n\nFull details:\n${v.details || ""}`,
  },
];

export function getCheckerConfig(slug: string): CheckerConfig | undefined {
  return CHECKER_CONFIGS.find((c) => c.slug === slug);
}
