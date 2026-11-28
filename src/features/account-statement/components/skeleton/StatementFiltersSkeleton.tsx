import FieldSkeleton from "@/components/skeleton/FieldSkeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const StatementFiltersSkeleton: FC = () => {
  return (
    <Panel className="p-4 sm:p-5">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <FieldSkeleton
          className="col-span-2 md:col-span-1"
          controlClassName="h-11"
          labelClassName="w-24"
        />
        <FieldSkeleton labelClassName="w-16" />
        <FieldSkeleton labelClassName="w-14" />
        <FieldSkeleton
          className="hidden xl:block"
          controlClassName="h-11"
          labelClassName="w-28"
        />
      </div>
    </Panel>
  );
};

export default StatementFiltersSkeleton;
