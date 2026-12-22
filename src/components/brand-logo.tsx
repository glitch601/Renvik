import Image from "next/image";
import { BRAND_ASSETS, BRAND_NAME } from "@/lib/brand";

export type BrandLogoSize = "xs" | "sm" | "header" | "md" | "lg";

const LOGO_CONFIG: Record<
  BrandLogoSize,
  {
    markSize: number;
    gapClass: string;
    textClass: string;
    tmClass: string;
  }
> = {
  xs: {
    markSize: 19,
    gapClass: "gap-2",
    textClass: "text-[12.5px] tracking-[0.01em]",
    tmClass: "-top-[0.58em] text-[7px]",
  },
  sm: {
    markSize: 24,
    gapClass: "gap-2",
    textClass: "text-[14.5px] tracking-[0.01em] sm:text-[15.5px]",
    tmClass: "-top-[0.64em] text-[7.5px]",
  },
  header: {
    markSize: 27,
    gapClass: "gap-2.5",
    textClass: "text-[15px] tracking-[0.01em] sm:text-[17px]",
    tmClass: "-top-[0.66em] text-[8px]",
  },
  md: {
    markSize: 32,
    gapClass: "gap-2.5",
    textClass: "text-[19px] tracking-[0.01em] sm:text-[21px]",
    tmClass: "-top-[0.7em] text-[9px]",
  },
  lg: {
    markSize: 38,
    gapClass: "gap-3",
    textClass: "text-[22px] tracking-[0.01em] sm:text-[25px]",
    tmClass: "-top-[0.72em] text-[10px]",
  },
};

/**
 * Splits "THE TRADER'S GUILD" (or custom env override) into the two-weight
 * geometric trademark pairing ("THE TRADER'S" ExtraBold + "GUILD" Medium + "TM")
 * preserving every word including "THE" and exact "TRADER'S GUILD" spelling.
 */
function getTrademarkWordmarkParts(rawBrandName: string): {
  primary: string;
  secondary: string;
} {
  const cleaned = rawBrandName
    .replace(/™|®/g, "")
    .trim()
    .toUpperCase();
  const parts = cleaned.split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return { primary: "THE TRADER'S", secondary: "GUILD" };
  }
  if (parts.length === 1) {
    return { primary: parts[0] ?? "THE TRADER'S GUILD", secondary: "" };
  }
  return {
    primary: parts.slice(0, -1).join(" "),
    secondary: parts[parts.length - 1] ?? "GUILD",
  };
}

/**
 * Renders the full brand trademark lockup ("THE TRADER'S GUILD™") pairing the
 * 3D faceted emerald geometric emblem with two-weight geometric typography,
 * switching cleanly between dark and light themes via CSS `[data-theme]`
 * with zero hydration flash.
 */
export function BrandLogo({
  size = "header",
  priority = false,
  className = "",
}: {
  size?: BrandLogoSize;
  priority?: boolean;
  className?: string;
}) {
  const cfg = LOGO_CONFIG[size];
  const { primary, secondary } = getTrademarkWordmarkParts(BRAND_NAME);

  return (
    <span
      aria-label={`${BRAND_NAME}™`}
      className={`brand-logo-wrap inline-flex shrink-0 select-none items-center ${cfg.gapClass} ${className}`}
    >
      <BrandMark size={cfg.markSize} priority={priority} />
      <span
        className={`font-editorial inline-flex items-baseline leading-none whitespace-nowrap ${cfg.textClass}`}
      >
        <span className="loader-tm-primary font-extrabold">{primary}</span>
        {secondary ? (
          <span className="loader-tm-secondary ml-[0.26em] font-medium">
            {secondary}
          </span>
        ) : null}
        <sup
          aria-hidden="true"
          className={`loader-tm-symbol ml-[0.14em] font-bold tracking-[0.04em] ${cfg.tmClass}`}
        >
          TM
        </sup>
      </span>
    </span>
  );
}

/**
 * Renders the compact square 3D faceted emerald brand emblem mark, switching
 * cleanly between dark and light mode via CSS `[data-theme]`.
 */
export function BrandMark({
  size = 28,
  priority = false,
  className = "",
}: {
  size?: number;
  priority?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`brand-logo-wrap inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={BRAND_ASSETS.markDark}
        alt={BRAND_NAME}
        width={256}
        height={256}
        priority={priority}
        className="brand-asset-dark h-full w-full select-none object-contain"
      />
      <Image
        src={BRAND_ASSETS.markLight}
        alt={BRAND_NAME}
        width={256}
        height={256}
        priority={priority}
        className="brand-asset-light h-full w-full select-none object-contain"
      />
    </span>
  );
}
