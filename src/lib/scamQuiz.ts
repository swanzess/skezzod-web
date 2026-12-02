/**
 * Spot the Scam — quiz message bank.
 *
 * Ported verbatim from skezzod-app's src/screens/SpotTheScamScreen.tsx
 * (MESSAGES array). There is no backend endpoint for this content (the
 * backend's learn.py module docstring mentions a future /api/v1/learn/quiz
 * but only /daily, /videos and /progress are actually implemented), so
 * this is static content, same as the Scam Playbook.
 */

export type MessageType = "SMS" | "EMAIL";

export interface QuizMessage {
  id: string;
  difficulty: 1 | 2 | 3;
  type: MessageType;
  isScam: boolean;
  content: string;
  sender: string;
  explanation: string;
  flags: string[];
  category: string;
}

export const QUIZ_MESSAGES: QuizMessage[] = [
  // ── Easy ──
  {
    id: "m1",
    difficulty: 1,
    type: "SMS",
    isScam: true,
    content:
      "USPS: Your package #9400111 is on hold. A $2.99 delivery fee is required: http://usps-parcel-now.cc/pay",
    sender: "USPS Notifications",
    explanation:
      "Real USPS never requests payment by text. The .cc domain is not USPS (which uses usps.com or usps.gov). The fee is a classic delivery fraud signal.",
    flags: ["Non-official domain", "Payment request by SMS", ".cc TLD"],
    category: "Delivery Fraud",
  },
  {
    id: "m2",
    difficulty: 1,
    type: "SMS",
    isScam: false,
    content: "Your Chase verification code is 847291. Valid for 10 minutes. Never share this code with anyone.",
    sender: "Chase",
    explanation:
      "This is a legitimate 2FA code. It contains only a code — no link, no payment request, no urgency beyond normal expiry. Real bank OTPs look exactly like this.",
    flags: [],
    category: "Legitimate",
  },
  {
    id: "m3",
    difficulty: 1,
    type: "SMS",
    isScam: true,
    content:
      "FINAL NOTICE: IRS Tax Warrant #TW-2026-0447 issued against you. Call 1-800-555-0199 immediately to avoid arrest.",
    sender: "+1 (202) 555-0149",
    explanation:
      'The IRS initiates contact by letter — never by phone call. "Tax warrant" and "arrest" language is a fear tactic. The callback number is not an IRS number.',
    flags: ["IRS never calls first", "Arrest threat", "Urgency pressure", "Unknown number"],
    category: "Government Impersonation",
  },
  // ── Medium ──
  {
    id: "m4",
    difficulty: 2,
    type: "EMAIL",
    isScam: true,
    content:
      "Your Amazon account requires verification. Unusual login detected from Ukraine. Verify immediately or your account will be suspended within 24 hours.\n\nClick here: amazon-security-verify.com/account",
    sender: "security@amazon-notifications.net",
    explanation:
      "Amazon's real domain is @amazon.com — not @amazon-notifications.net. The link goes to amazon-security-verify.com, not amazon.com. The 24-hour threat is an urgency tactic.",
    flags: [
      "Sender domain not amazon.com",
      "Link goes to different domain",
      "24-hour urgency pressure",
      "Account suspension threat",
    ],
    category: "Phishing",
  },
  {
    id: "m5",
    difficulty: 2,
    type: "SMS",
    isScam: false,
    content:
      "Hi, this is Dr. Chen's office confirming your appointment tomorrow at 2:30 PM. Reply STOP to cancel. Questions? Call 404-555-0128.",
    sender: "Dr. Chen's Office",
    explanation:
      "Legitimate appointment reminder. No link, no payment, no urgency, no personal information request. Provides a real callback number.",
    flags: [],
    category: "Legitimate",
  },
  {
    id: "m6",
    difficulty: 2,
    type: "SMS",
    isScam: true,
    content:
      "Hi Mom, it's me. I got into an accident and I'm at the police station. Please don't tell Dad yet. I need $2,400 for bail. Can you Zelle it to 404-555-0177?",
    sender: "Unknown Number",
    explanation:
      'Classic AI voice clone script — adapted to SMS. The "don\'t tell Dad" is an isolation tactic. Bail payment is never done via Zelle. Always call the person back on their stored number.',
    flags: [
      "Secrecy request (isolation)",
      "Bail via Zelle (never legitimate)",
      "Unknown number claiming to be known person",
      "No callback number offered",
    ],
    category: "AI Voice Clone",
  },
  // ── Hard ──
  {
    id: "m7",
    difficulty: 3,
    type: "EMAIL",
    isScam: true,
    content:
      "Hi Sarah, Hope you're well! As we discussed, the wire instructions for the closing on Thursday have changed. The new account is:\n\nBank: First National\nRouting: 021000021\nAccount: 9847361200\n\nPlease process by 3pm. Thanks, Michael Chen\nSunrise Title Company",
    sender: "mchen@sunrise-title-co.net",
    explanation:
      "Real estate wire fraud. The domain is sunrise-title-co.net (not .com). Wire instructions that change at the last minute are the #1 warning sign. Always call the title company on a number you look up yourself.",
    flags: ["Last-minute wire change", "Domain may be spoofed", "Never verify wire instructions only via email"],
    category: "Wire Fraud",
  },
  {
    id: "m8",
    difficulty: 3,
    type: "SMS",
    isScam: false,
    content:
      "Your Amazon order #112-3847291-6 has shipped via UPS. Estimated delivery Friday. Track: ups.com/track?trackingNumber=1Z999AA10123456784",
    sender: "Amazon",
    explanation:
      "Legitimate shipping notification. The link goes to ups.com (not a spoofed domain). There's no payment request, no urgency, and the tracking number format is correct for UPS.",
    flags: [],
    category: "Legitimate",
  },
  {
    id: "m9",
    difficulty: 3,
    type: "SMS",
    isScam: true,
    content:
      "Hi! I came across your profile and noticed we have a lot in common. I work in finance in Hong Kong. I'd love to share some investment opportunities with you when you're ready. No pressure! 😊",
    sender: "+852 9876 5432",
    explanation:
      'Opening move of a pig butchering investment scam. The casual opener, overseas professional, and "no pressure" framing are deliberate trust-building tactics. The conversation will eventually pivot to crypto investment.',
    flags: [
      "Unsolicited contact from unknown number",
      "International number",
      "Finance/investment mention",
      "Overly friendly opener",
    ],
    category: "Investment Fraud",
  },
];
