import Timeline from "@/components/common/Timeline";
import RfqSectionCard from "@/features/rfq/components/RfqSectionCard";
import type { RfqActivityActor, RfqItem } from "@/features/rfq/types";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC } from "react";

const ACTOR_LABELS: Record<RfqActivityActor, string> = {
  buyer: "Buyer",
  supplier: "You",
  system: "System",
};

const RfqActivityCard: FC<{ rfq: RfqItem; delay?: number }> = ({
  rfq,
  delay,
}) => {
  const items = [...rfq.activity]
    .sort((a, b) => b.at.localeCompare(a.at))
    .map((entry) => ({
      id: entry.id,
      title: entry.title,
      description: entry.description,
      note: `${ACTOR_LABELS[entry.actor]} · ${formatIstDateTime(entry.at)}`,
      completed: true,
    }));

  return (
    <RfqSectionCard title="Activity" delay={delay}>
      {items.length > 0 ? (
        <Timeline items={items} ariaLabel={`Activity for ${rfq.id}`} />
      ) : (
        <p className="text-sm text-secondary-text">No activity yet.</p>
      )}
    </RfqSectionCard>
  );
};

export default RfqActivityCard;
