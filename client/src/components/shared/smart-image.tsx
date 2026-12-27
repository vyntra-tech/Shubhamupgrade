import { useEffect, useState } from "react";
import { cn, getInitials } from "@/utils/cn";
import { resolveMediaUrl } from "@/utils/media";

interface SmartImageProps {
  src?: string | null;
  alt: string;
  fallbackText?: string;
  className?: string;
  fallbackClassName?: string;
}

export function SmartImage({
  src,
  alt,
  fallbackText,
  className = "h-12 w-12 rounded-xl object-cover",
  fallbackClassName,
}: SmartImageProps) {
  const resolvedSrc = resolveMediaUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center rounded-xl bg-[#FFF0E5] text-[#FF6B00] font-semibold border border-[#FFD8BF] select-none shrink-0",
          className,
          fallbackClassName
        )}
      >
        <span className="text-sm tracking-tight">{getInitials(fallbackText || alt)}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("shrink-0 bg-[#F8FAFC]", className)}
    />
  );
}
