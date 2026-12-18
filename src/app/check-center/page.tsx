"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { PageHeading } from "@/components/PageHeading";
import { EnhancementTile } from "@/components/EnhancementTile";

const TOOLS: { href: string; title: string; blurb: string }[] = [
  { href: "/check-center/qr-guardian", title: "QR Code Guardian", blurb: "Check a QR code's destination before you follow it." },
  { href: "/check-center/shopsafe", title: "ShopSafe", blurb: "Check an unfamiliar online storefront before you buy." },
  { href: "/check-center/brand-impersonation", title: "Brand Impersonation", blurb: "Confirm a site is really the brand it claims to be." },
  { href: "/check-center/before-you-pay", title: "Before You Pay", blurb: "Check a payment before you send it, not after." },
  { href: "/check-center/attachment-inspector", title: "Attachment Inspector", blurb: "Check a file's type, size, and hash before you open it." },
  { href: "/check-center/app-safety", title: "App Safety Checker", blurb: "Check an app's developer and requested permissions before you install it." },
  { href: "/check-center/email-authenticity", title: "Email Authenticity", blurb: "Check an email's headers for SPF/DKIM/DMARC results and sender consistency." },
  { href: "/check-center/calendar-invite", title: "Calendar Invite Checker", blurb: "Check a calendar invite's meeting link and language before you join." },
  { href: "/check-center/media-provenance", title: "Media Provenance", blurb: "See a photo or video's signed Content Credentials (C2PA) record, if it has one." },
  { href: "/check-center/social-profile-safety", title: "Social Media Safety Checker", blurb: "Check a profile, match, or DM for scam language and classic catfishing storylines." },
  { href: "/check-center/voice-deepfake", title: "Voice/Deepfake Analysis", blurb: "Check a voice clip for signs of AI-generated or cloned speech." },
  { href: "/check-center/reverse-image", title: "Reverse Image Verification", blurb: "Check where else a photo appears online — useful for spotting a reused or stolen profile picture." },
];

export default function CheckCenterHubPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / next generation"
        title="Advanced Check Center"
        description="Specialized tools for the specific moments a general message check doesn't quite cover."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <EnhancementTile key={t.href} href={t.href} eyebrow="Check Center" title={t.title} description={t.blurb} />
        ))}
      </div>
    </div>
  );
}
