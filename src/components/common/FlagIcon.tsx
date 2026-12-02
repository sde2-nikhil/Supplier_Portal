import { cn } from "@/utils/cn";
import { type FC } from "react";

interface FlagIconProps {
  iso: string;
  className?: string;
}

const FlagIcon: FC<FlagIconProps> = ({ iso, className }) => {
  return (
    <span
      aria-hidden="true"
      className={cn(
        `fi fi-${iso.toLowerCase()} shrink-0 rounded-[3px] text-xl`,
        className,
      )}
    />
  );
};

export default FlagIcon;
