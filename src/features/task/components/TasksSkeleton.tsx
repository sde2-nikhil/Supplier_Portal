import { ActionList } from "@/components/common/ActionListItem";
import ActionListItemSkeleton from "@/components/skeleton/ActionListItemSkeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const TasksSkeleton: FC = () => {
  return (
    <Panel role="status" aria-busy="true" aria-label="Loading your tasks">
      <ActionList>
        {Array.from({ length: 4 }, (_, i) => (
          <ActionListItemSkeleton key={i} />
        ))}
      </ActionList>
      <span className="sr-only">Loading…</span>
    </Panel>
  );
};

export default TasksSkeleton;
