import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const AddressesSkeleton: FC = () => {
  return (
    <Panel className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="mt-5 flex flex-col gap-4 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:p-5">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-64 max-w-full" />
          <Skeleton className="h-6 w-44 max-w-full" />
        </div>
        <Skeleton className="h-10 w-28" />
      </div>
    </Panel>
  );
};

export default AddressesSkeleton;
