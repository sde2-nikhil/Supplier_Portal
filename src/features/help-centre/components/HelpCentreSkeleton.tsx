import Skeleton from "@/components/skeleton/Skeleton";
import { type FC } from "react";

const HelpCentreSkeleton: FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading help centre"
      className="space-y-6"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:p-4"
          >
            <Skeleton className="size-9 rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="rounded-2xl border border-border p-5">
          <Skeleton className="h-5 w-40" />
          <div className="mt-5 space-y-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex items-start gap-3">
                <Skeleton className="size-9 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
        </div>
      </div>

      <span className="sr-only">Loading help centre…</span>
    </div>
  );
};

export default HelpCentreSkeleton;
