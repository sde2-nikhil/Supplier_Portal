import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const TeamMembersSkeleton: FC = () => {
  return (
    <Panel className="overflow-hidden">
      {" "}
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-10 w-36" />
      </div>
      <ResponsiveTableSkeleton
        ariaLabel="Loading team members"
        actionType="button"
        columnCount={3}
        rowCount={2}
        showToolbar={false}
        withPanel={false}
      />
    </Panel>
  );
};

export default TeamMembersSkeleton;
