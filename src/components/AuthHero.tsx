import Image from "next/image";

/**
 * Photographic side panel for the sign in / sign up screens.
 * Hidden below `md` — auth forms stay single-column on mobile.
 */
export function AuthHero({ quote }: { quote: string }) {
  return (
    <div className="relative hidden overflow-hidden bg-[#052e34] md:block">
      <Image
        src="/brand/family-connect-hero.jpg"
        alt="A daughter helping her mother check something on her phone together"
        fill
        sizes="(min-width: 768px) 50vw, 0px"
        className="object-cover object-[center_30%]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#052e34] via-[#052e34]/35 to-[#052e34]/5" />
      <div className="absolute inset-x-0 bottom-0 p-10">
        <p className="max-w-sm text-xl font-semibold leading-snug text-white">{quote}</p>
      </div>
    </div>
  );
}
