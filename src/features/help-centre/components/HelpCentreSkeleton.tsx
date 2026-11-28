import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import type { FC } from "react";

const HelpCentreSkeleton: FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading help centre"
      className="space-y-6"
    >
      <Skeleton className="h-14 w-full rounded-lg" />

      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex min-h-16 items-center gap-2 rounded-lg border border-border px-2.5 py-3 sm:gap-3 sm:px-4"
          >
            <Skeleton className="size-5 shrink-0 rounded sm:size-6" />
            <Skeleton className="h-4 min-w-0 flex-1" />
            <Skeleton className="hidden size-4 shrink-0 lg:block" />
          </div>
        ))}
      </div>

      <Panel className="p-5 sm:p-6">
        <Skeleton className="h-6 w-56 max-w-full" />

        <div className="mt-5 divide-y divide-border border-t border-border">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="flex min-h-18 items-center justify-between gap-4 py-4"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-72 max-w-full" />
              </div>
              <Skeleton className="size-4 shrink-0" />
            </div>
          ))}
        </div>
      </Panel>

      <div className="flex flex-col gap-4 rounded-xl border border-dashed border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-6 shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-52 max-w-full" />
          </div>
        </div>
        <Skeleton className="h-10 w-36" />
      </div>

      <span className="sr-only">Loading help centre…</span>
    </div>
  );
};

export default HelpCentreSkeleton;
