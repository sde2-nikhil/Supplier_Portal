import Skeleton from "@/components/skeleton/Skeleton";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface FieldSkeletonProps {
  controlClassName?: string;
  labelClassName?: string;
  className?: string;
}

const FieldSkeleton: FC<FieldSkeletonProps> = ({
  controlClassName = "h-10",
  labelClassName = "w-24",
  className,
}) => (
  <div className={cn("min-w-0", className)}>
    <div className="flex h-5 items-center">
      <Skeleton className={cn("h-3.5", labelClassName)} />
    </div>
    <Skeleton className={cn("mt-2 w-full rounded-lg", controlClassName)} />
  </div>
);

export default FieldSkeleton;
