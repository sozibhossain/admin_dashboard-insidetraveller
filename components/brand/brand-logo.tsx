import Image from "next/image";
import { BRAND } from "@/lib/branding";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "full" | "mark";
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

const variantMap = {
  full: {
    src: BRAND.logoSrc,
    width: 158,
    height: 48,
  },
  mark: {
    src: BRAND.markSrc,
    width: 40,
    height: 40,
  },
} as const;

export function BrandLogo({
  variant = "full",
  alt = BRAND.name,
  width,
  height,
  className,
  priority = false,
}: BrandLogoProps) {
  const asset = variantMap[variant];

  return (
    <Image
      src={asset.src}
      alt={alt}
      width={width ?? asset.width}
      height={height ?? asset.height}
      priority={priority}
      className={cn("h-auto w-auto object-contain", className)}
    />
  );
}
