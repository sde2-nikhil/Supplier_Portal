import { ActionList } from "@/components/common/ActionListItem";
import ActionListItemSkeleton from "@/components/skeleton/ActionListItemSkeleton";
import CardHeader from "@/features/dashboard/components/skeleton/CardHeader";
import CardShell from "@/features/dashboard/components/skeleton/CardShell";
import { type FC } from "react";

const AttentionSkeleton: FC = () => {
  return (
    <CardShell>
      <CardHeader />
      <ActionList>
        {Array.from({ length: 4 }, (_, i) => (
          <ActionListItemSkeleton key={i} />
        ))}
      </ActionList>
    </CardShell>
  );
};

export default AttentionSkeleton;
