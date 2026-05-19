import Image from "next/image";

interface ManagedImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

const isManagedByNextImage = (src: string) => {
  if (!src) return false;

  if (src.startsWith("/")) return true;

  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname.endsWith("cloudinary.com");
  } catch {
    return false;
  }
};

export function ManagedImage({
  src,
  alt,
  width,
  height,
  className,
  sizes,
  priority = false,
}: ManagedImageProps) {
  if (isManagedByNextImage(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        className={className}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
