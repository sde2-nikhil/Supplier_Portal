import Skeleton from "@/components/skeleton/Skeleton";
import Line from "@/features/dashboard/components/skeleton/Line";
import { type FC } from "react";

const HelpSkeleton: FC = () => {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex items-center gap-4">
        <Skeleton className="size-6 shrink-0" />
        <div>
          <Line box="h-6" bar="h-4 w-52" />
          <Line box="mt-0.5 h-5" bar="h-3.5 w-64 max-w-full" />
        </div>
      </div>
      <Skeleton className="ml-10 h-4 w-36 sm:ml-0" />
    </div>
  );
};

export default HelpSkeleton;
