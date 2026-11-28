import { CubeIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface LogoProps {
  size?: "md" | "lg";
  className?: string;
}

const Logo: FC<LogoProps> = ({ size, className }) => {
  return (
    <div
      className={cn(
        "flex items-center gap-2 font-semibold text-foreground",
        className,
      )}
    >
      <CubeIcon className={size === "lg" ? "size-9" : "size-6"} />
      <span className={size === "lg" ? "text-2xl" : "text-base"}>
        Supplier Portal
      </span>
    </div>
  );
};

export default Logo;
