/**
 * Scam Playbook — static reference content.
 *
 * Ported verbatim from skezzod-app's src/screens/ScamPlaybookScreen.tsx
 * (SCAM_TYPES / CATEGORIES). There is no backend endpoint for this content
 * (see skezzod-api's app/api/v1/routes/learn.py — it defines a
 * PlaybookEntry model but no GET /playbook route), so it lives here as a
 * local data file instead of going through src/lib/api.ts.
 *
 * Note: the mobile screen's file header comment claims "22 scam types", but
 * its SCAM_TYPES array only actually defines these 9 — that mismatch exists
 * in the source file itself. This port includes exactly what SCAM_TYPES
 * contains, nothing invented to pad the count.
 */

export const CATEGORIES = ["All", "Financial", "Government", "AI-Powered", "Social", "Tech"] as const;

export type ScamCategory = (typeof CATEGORIES)[number];

export interface ScamPlaybookEntry {
  id: string;
  icon: string;
  name: string;
  category: Exclude<ScamCategory, "All">;
  severity: "critical" | "high" | "medium";
  victims_2026: string;
  avg_loss: string;
  hook: string;
  how_it_starts: string;
  psychological_hook: string;
  red_flags: string[];
  what_to_do: string;
  variants: string[];
}

export const SCAM_TYPES: ScamPlaybookEntry[] = [
  // Financial
  {
    id: "delivery_fraud",
    icon: "📦",
    name: "Package Delivery Fraud",
    category: "Financial",
    severity: "high",
    victims_2026: "14.2M",
    avg_loss: "$47",
    hook: "USPS/FedEx/UPS impersonation with fake tracking + payment request",
    how_it_starts:
      'You receive a text from "USPS" saying your package was held, has an address issue, or requires a small fee to release.',
    psychological_hook:
      "Creates anxiety about missing a delivery you might actually be expecting. The small dollar amount ($1.99–$4.99) feels low-stakes.",
    red_flags: [
      "URL is not usps.gov, fedex.com, or ups.com",
      "Asks for credit/debit card",
      "Creates urgency about return shipping",
      "QR code in physical mailer",
    ],
    what_to_do:
      "Go directly to the carrier's official website. Never click links. Track via the official app only.",
    variants: ["USPS quishing (QR code phishing)", 'FedEx "customs fee" SMS', 'Amazon "package problem" email'],
  },
  {
    id: "investment_fraud",
    icon: "📈",
    name: "Crypto Investment Fraud",
    category: "Financial",
    severity: "critical",
    victims_2026: "4.1M",
    avg_loss: "$11,400",
    hook: "Fake trading platform with fabricated returns and impossible withdrawal",
    how_it_starts:
      'Contact via dating app, social media DM, or random text. New "friend" mentions crypto trading gains casually, then offers to teach you.',
    psychological_hook:
      'The "pig butchering" playbook: weeks of relationship-building before mentioning investment. By then you trust the person.',
    red_flags: [
      "Platform you've never heard of",
      'Can\'t withdraw until you pay "taxes" or "fees"',
      "Profits look too consistent",
      "Contact initiated by stranger",
    ],
    what_to_do:
      "Do not invest with anyone you've only met online. Verify any platform at investor.gov before sending any money.",
    variants: ["Pig butchering romance", "Fake mining pools", '"Liquidity mining" scam', "AI trading bot fraud"],
  },
  {
    id: "real_estate_wire",
    icon: "🏡",
    name: "Real Estate Wire Fraud",
    category: "Financial",
    severity: "critical",
    victims_2026: "18,400",
    avg_loss: "$76,000",
    hook: "Last-minute wire instruction change intercepting home purchase closings",
    how_it_starts:
      'Scammers hack into real estate agent or title company email chains. Days before closing, they send a spoofed email with "updated" wire instructions.',
    psychological_hook:
      "You're already in a stressful, high-stakes moment. The email looks exactly like previous correspondence. The scammer has read all your emails.",
    red_flags: [
      "Wire instructions changed at the last minute",
      "Email asks you to confirm new account details",
      "New routing or account number",
    ],
    what_to_do:
      "ALWAYS call your title company on a number you look up yourself to verbally confirm wire instructions before sending any funds.",
    variants: ["Email compromise + wire redirect", "Escrow phishing email", "Closing attorney impersonation"],
  },
  // Government
  {
    id: "irs_impersonation",
    icon: "🏛️",
    name: "IRS Impersonation",
    category: "Government",
    severity: "high",
    victims_2026: "8.7M",
    avg_loss: "$1,200",
    hook: "Fake tax debt with arrest threat and gift card payment demand",
    how_it_starts:
      'Robocall or call from "IRS agent" with badge number. You owe back taxes. Pay immediately or face arrest, license suspension, or deportation.',
    psychological_hook:
      "Government authority + fear of criminal consequences. Badge number makes it feel official. Panic suppresses critical thinking.",
    red_flags: [
      "IRS never calls demanding immediate payment",
      "Gift card is never a valid payment method for taxes",
      "Threatens arrest if you hang up",
    ],
    what_to_do: "Hang up. Real IRS contact starts with a letter. If you think you owe taxes, call 1-800-829-1040.",
    variants: ["SSA suspension scam", "Medicare card scam", "FBI arrest warrant scam", "Immigration enforcement scam"],
  },
  // AI-Powered
  {
    id: "ai_voice_clone",
    icon: "🎭",
    name: "AI Voice Clone Scam",
    category: "AI-Powered",
    severity: "critical",
    victims_2026: "2.3M",
    avg_loss: "$4,700",
    hook: "Cloned family member voice in fake emergency demanding wire/Zelle/gift card",
    how_it_starts:
      "Your phone shows a family member's name. The voice sounds exactly like them — because it was cloned from social media clips. They describe an emergency.",
    psychological_hook:
      "Voice recognition is hardwired to assign near-absolute trust. AI can clone a convincing voice in under 30 seconds from a 10-second sample.",
    red_flags: [
      "ANY emergency call requesting money",
      "Asking to keep it secret from other family members",
      "Requests gift cards, Zelle, or wire transfers",
    ],
    what_to_do: "Hang up. Call the family member back on their stored number. Create a family safe word for genuine emergencies.",
    variants: ["Grandparent scam", "Kidnapping ransom scam", "Fake accident bail request"],
  },
  {
    id: "deepfake_romance",
    icon: "💔",
    name: "Deepfake Romance Scam",
    category: "AI-Powered",
    severity: "critical",
    victims_2026: "3.2M",
    avg_loss: "$9,100",
    hook: "AI-generated persona builds romantic relationship over months before financial requests",
    how_it_starts:
      "Attractive profile on dating app or social media contacts you. Relationship builds over weeks/months. Claims to be overseas (military, oil rig, doctor).",
    psychological_hook:
      "Loneliness + gradual trust + love are powerful enough to override all warning signs. Scammer invests months of time deliberately.",
    red_flags: [
      "Always has a reason they can't video call",
      "Asks for money for emergencies, flights, medical bills",
      "Relationship escalates unusually fast",
      "Profile photos reverse-search to stock images",
    ],
    what_to_do:
      "Reverse image search ALL photos. Insist on a live video call with specific actions (hold up a piece of paper). Never send money to someone you haven't met in person.",
    variants: ["Military romance scam", "Pig butchering (investment + romance)", "Oil rig worker scam"],
  },
  // Social
  {
    id: "social_media_impersonation",
    icon: "📱",
    name: "Social Media Account Takeover",
    category: "Social",
    severity: "medium",
    victims_2026: "6.1M",
    avg_loss: "$300",
    hook: "Hacked/cloned account of friend asking for emergency money or gift cards",
    how_it_starts:
      "Message from a friend or family member's account asking for help. They're stuck somewhere, phone is dead, need Venmo/gift card urgently.",
    psychological_hook:
      "You trust your friend. The request is small. Helping someone you know feels like the right thing to do.",
    red_flags: ["Slightly different tone than usual", "Can't call them to verify", "Urgency + payment request together"],
    what_to_do: "Call the friend directly before responding to any money request from a social account. Accounts get hacked constantly.",
    variants: ["Facebook Marketplace pickup scam", "Instagram influencer giveaway", "TikTok investment scam"],
  },
  // Tech
  {
    id: "tech_support",
    icon: "💻",
    name: "Tech Support Scam",
    category: "Tech",
    severity: "high",
    victims_2026: "5.4M",
    avg_loss: "$2,900",
    hook: "Fake virus warning → fake Microsoft/Apple call → remote access → bank account drain",
    how_it_starts:
      'Pop-up on computer says your device is infected with a virus. Calls a "Microsoft" or "Apple" support number. Technician asks for remote access to "fix" it.',
    psychological_hook:
      "Fear of computer damage + authority of Microsoft/Apple brand. Once they have remote access, they can see everything including banking.",
    red_flags: [
      "Pop-up that locks your browser",
      "Urgent phone number to call",
      "Remote access software (AnyDesk, TeamViewer)",
      'Gift card payment for "warranty"',
    ],
    what_to_do: "Close the browser (force quit if needed). Microsoft and Apple never proactively call you about viruses.",
    variants: ["Browser lockout pop-up", "Fake Windows Defender alert", "Apple ID suspension email"],
  },
  {
    id: "subscription_trap",
    icon: "🔄",
    name: "Subscription Trap",
    category: "Tech",
    severity: "medium",
    victims_2026: "12.8M",
    avg_loss: "$180",
    hook: 'Hidden recurring billing in "free trial" with pre-checked opt-in and buried cancellation',
    how_it_starts:
      'Ad for free trial of an app, VPN, or AI tool. You sign up with card details "just in case." Cancellation requires calling a number that never picks up.',
    psychological_hook:
      "The small amount per month feels negligible. By the time you notice, months of charges have accumulated. Cancellation friction is intentional.",
    red_flags: [
      'Credit card required for "free" trial',
      "Pre-checked annual billing box",
      "No clear monthly cost displayed",
      "Cancellation only via phone",
    ],
    what_to_do: "Use a virtual card number for trials. Check bank statements monthly. Screenshot cancellation confirmations.",
    variants: ["AI tool subscription trap", "VPN negative-option billing", "App Store hidden subscription"],
  },
];
