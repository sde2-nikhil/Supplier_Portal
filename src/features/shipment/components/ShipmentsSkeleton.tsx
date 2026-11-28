import Panel from "@/components/ui/Panel";
import Skeleton from "@/components/skeleton/Skeleton";

const ShipmentsSkeleton = () => (
  <div role="status" aria-busy="true" aria-label="Loading shipments">
    <Panel className="overflow-visible!">
      <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-[minmax(0,420px)_12rem_1fr] sm:items-center">
        <Skeleton className="h-11" />
        <Skeleton className="h-11 w-full max-w-48" />
        <Skeleton className="h-4 w-16 justify-self-end" />
      </div>

      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="border-b border-border p-4 last:border-0 sm:p-6"
        >
          <div className="flex gap-3">
            <Skeleton className="size-10 shrink-0" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-36 max-w-full" />
              <Skeleton className="mt-2 h-4 w-56 max-w-full" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, field) => (
              <div key={field}>
                <Skeleton className="h-3 w-24 max-w-full" />
                <Skeleton className="mt-2 h-4 w-28 max-w-full" />
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-5 gap-1">
            {Array.from({ length: 5 }, (_, step) => (
              <div key={step} className="flex flex-col items-center gap-2">
                <Skeleton className="size-5 rounded-full" />
                <Skeleton className="h-3 w-14 max-w-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </Panel>
    <span className="sr-only">Loading…</span>
  </div>
);

export default ShipmentsSkeleton;
