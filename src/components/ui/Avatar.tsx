import { cn } from "@/utils/cn";
import { getInitials } from "@/utils/format.utils";
import { sanitizeImageSrc } from "@/utils/sanitize.utils";
import { useState, type FC } from "react";

const SIZES = {
  sm: "size-9 text-xs",
  md: "size-10 text-sm",
  lg: "size-16 text-xl",
  xl: "size-24 text-3xl",
} as const;

export type AvatarSize = keyof typeof SIZES;

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
}

const Avatar: FC<AvatarProps> = ({
  name,
  src: rawSrc,
  size = "md",
  className,
}) => {
  const src = sanitizeImageSrc(rawSrc);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border font-semibold select-none",
        showImage ? "border-border bg-surface" : "border-primary inverted",
        SIZES[size],
        className,
      )}
    >
      {showImage && src ? (
        <img
          src={src}
          alt=""
          draggable={false}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="size-full object-cover motion-safe:animate-fade-in"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
};

export default Avatar;
