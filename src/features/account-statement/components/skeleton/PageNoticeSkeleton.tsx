import Skeleton from "@/components/skeleton/Skeleton";
import { type FC } from "react";

const PageNoticeSkeleton: FC = () => {
  return (
    <div className="flex items-start gap-3">
      <Skeleton className="mt-0.5 size-5 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2 pt-1">
        <Skeleton className="h-3.5 w-full max-w-xl" />
        <Skeleton className="h-3.5 w-2/3 max-w-sm" />
      </div>
    </div>
  );
};

export default PageNoticeSkeleton;
