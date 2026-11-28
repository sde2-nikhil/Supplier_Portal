import { cn } from "@/utils/cn";
import { type FC } from "react";

interface SkeletonProps {
  className?: string;
}

const Skeleton: FC<SkeletonProps> = ({ className }) => {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-md bg-foreground/10 motion-safe:animate-pulse", className)}
    />
  );
};

export default Skeleton;
