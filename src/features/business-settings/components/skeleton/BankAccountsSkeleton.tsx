import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const BankAccountsSkeleton: FC = () => {
  return (
    <Panel className="p-5 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-6 w-52 max-w-full" />
        <Skeleton className="size-6 shrink-0" />
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <Skeleton className="size-12 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-5 w-48 max-w-full" />
          <Skeleton className="h-4 w-56 max-w-full" />
          <Skeleton className="h-4 w-44 max-w-full" />
        </div>
        <Skeleton className="h-6 w-24" />
      </div>

      <div className="mt-6 flex items-start gap-2">
        <Skeleton className="mt-0.5 size-4 shrink-0" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>

      <Skeleton className="mt-5 h-10 w-40" />
    </Panel>
  );
};

export default BankAccountsSkeleton;
