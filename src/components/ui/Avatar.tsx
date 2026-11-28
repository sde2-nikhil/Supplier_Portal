import { cn } from "@/utils/cn";
import { getInitials } from "@/utils/format.utils";
import { type FC } from "react";

const SIZES = { sm: "size-9 text-xs", md: "size-10 text-sm" } as const;

interface AvatarProps {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}

const Avatar: FC<AvatarProps> = ({ name, size = "md", className }) => {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-primary inverted font-semibold",
        SIZES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
};

export default Avatar;
