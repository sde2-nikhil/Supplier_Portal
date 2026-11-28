import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const CategoriesSkeleton: FC = () => {
  return (
    <Panel className="p-5 sm:p-6">
      <Skeleton className="h-6 w-36" />
      <Skeleton className="mt-2 h-4 w-72 max-w-full" />

      <div className="mt-5 flex flex-wrap gap-2">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-8 w-32 max-w-full" />
        ))}
      </div>

      <Skeleton className="mt-7 h-5 w-16" />

      <div className="mt-4 flex flex-wrap gap-2">
        <Skeleton className="h-8 w-24" />
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-36" />
      </div>
    </Panel>
  );
};

export default CategoriesSkeleton;
