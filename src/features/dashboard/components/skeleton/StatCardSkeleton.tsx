import Skeleton from "@/components/skeleton/Skeleton";
import { type FC } from "react";

const StatCardSkeleton: FC = () => {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="size-5 shrink-0" />
      </div>
      <Skeleton className="mt-4 h-8 w-14 sm:h-9" />
      <div className="mt-4 flex items-center justify-between gap-3">
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="size-4 shrink-0" />
      </div>
    </div>
  );
};

export default StatCardSkeleton;
