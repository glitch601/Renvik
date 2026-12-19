import Image from "next/image";
import { BRAND_ASSETS, BRAND_NAME } from "@/lib/brand";

type BrandLogoSize = "xs" | "sm" | "header" | "md" | "lg";

const LOGO_SIZE_STYLES: Record<BrandLogoSize, string> = {
  xs: "h-[22px] w-auto",
  sm: "h-[26px] w-auto sm:h-[28px]",
  header: "h-[27px] w-auto sm:h-[32px]",
  md: "h-[34px] w-auto sm:h-[38px]",
  lg: "h-[40px] w-auto sm:h-[46px]",
};

/**
 * Renders the Renvik Labs full brand lockup and automatically switches
 * between dark-mode and light-mode assets via CSS `[data-theme]` with
 * zero hydration flash (safe in both Server and Client Components).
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
  const sizeClass = LOGO_SIZE_STYLES[size];

  return (
    <span className={`brand-logo-wrap inline-flex shrink-0 items-center ${className}`}>
      <Image
        src={BRAND_ASSETS.logoDark}
        alt={BRAND_NAME}
        width={857}
        height={200}
        priority={priority}
        className={`brand-asset-dark select-none object-contain ${sizeClass}`}
      />
      <Image
        src={BRAND_ASSETS.logoLight}
        alt={BRAND_NAME}
        width={809}
        height={196}
        priority={priority}
        className={`brand-asset-light select-none object-contain ${sizeClass}`}
      />
    </span>
  );
}

/**
 * Renders the compact square Renvik Labs emblem mark, switching cleanly
 * between dark and light mode via CSS `[data-theme]`.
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
