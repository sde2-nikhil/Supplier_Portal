import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import type { FC } from "react";

interface Props {
  gripType?: string;
}

const GridSkeleton: FC<Props> = ({ gripType }) => (
  <Panel role="status" aria-busy="true" aria-label={`Loading ${gripType} grid`}>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border p-4 lg:grid-cols-[minmax(0,420px)_12rem_1fr]">
      <Skeleton className="col-span-2 h-11 lg:col-span-1" />
      <Skeleton className="h-11 w-full max-w-48" />
      <Skeleton className="h-5 w-16 justify-self-end self-center" />
    </div>

    <div className="flex min-h-14 items-center justify-between border-b border-border px-4 py-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-10 w-24" />
    </div>

    <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="rounded-xl border border-border p-4">
          <Skeleton className="mb-4 h-32" />
          <Skeleton className="mb-3 h-5 w-3/4" />
          <Skeleton className="mb-3 h-4 w-1/2" />
          <Skeleton className="h-5 w-full" />
        </div>
      ))}
    </div>

    <span className="sr-only">Loading {gripType} grid…</span>
  </Panel>
);

export default GridSkeleton;
