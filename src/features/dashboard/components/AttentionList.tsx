import ActionListItem, { ActionList } from "@/components/common/ActionListItem";
import EmptyState from "@/components/common/EmptyState";
import {
  AlertIcon,
  BagIcon,
  CheckCircleIcon,
  DocumentIcon,
} from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import SectionCard from "@/features/dashboard/components/SectionCard";
import type { AttentionItem, AttentionKind } from "@/features/dashboard/types";
import { type ComponentType, type FC, type SVGProps } from "react";

const ICONS: Record<AttentionKind, ComponentType<SVGProps<SVGSVGElement>>> = {
  order: BagIcon,
  quote: DocumentIcon,
  invoice: AlertIcon,
};

interface AttentionListProps {
  items: AttentionItem[];
  onAction?: (item: AttentionItem) => void;
}

const AttentionList: FC<AttentionListProps> = ({ items, onAction }) => {
  return (
    <SectionCard
      id="attention"
      title="Needs your attention"
      count={items.length}
      action={{ label: "View all", to: APP_ROUTES.tasks }}
    >
      {items.length === 0 ? (
        <EmptyState
          icon={CheckCircleIcon}
          title="You're all caught up"
          description="Nothing needs your attention right now."
        />
      ) : (
        <ActionList>
          {items.map((item) => (
            <ActionListItem
              key={item.id}
              icon={ICONS[item.kind] ?? DocumentIcon}
              title={item.title}
              subtitle={item.subtitle}
              action={{
                label: item.actionLabel,
              }}
              onAction={() => onAction?.(item)}
              tone={item.kind === "invoice" ? "danger" : "default"}
            />
          ))}
        </ActionList>
      )}
    </SectionCard>
  );
};

export default AttentionList;
