import Image from "next/image";

/**
 * Compact photo banner for inside the signed-in app (Protection, Learn,
 * Intel) — the same gradient-overlay treatment as the marketing hero and
 * AuthHero, just shorter, so these pages get a human face instead of
 * being pure data/chrome.
 */
export function PageHero({
  src,
  alt,
  eyebrow,
  heading,
}: {
  src: string;
  alt: string;
  eyebrow: string;
  heading: string;
}) {
  return (
    <div className="relative mt-6 h-40 overflow-hidden rounded-2xl bg-[#052e34] sm:h-52">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 896px, 100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#052e34]/90 via-[#052e34]/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <span className="text-xs font-bold tracking-[0.18em] text-[#a9efda]">{eyebrow}</span>
        <p className="mt-1 max-w-md font-display text-lg font-bold leading-snug text-white sm:text-xl">
          {heading}
        </p>
      </div>
    </div>
  );
}
