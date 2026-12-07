import RecordActivityCard from "@/components/record/RecordActivityCard";
import type { RfqActivityActor, RfqItem } from "@/features/rfq/types";
import { type FC } from "react";

const ACTOR_LABELS: Record<RfqActivityActor, string> = {
  buyer: "Buyer",
  supplier: "You",
  system: "System",
};

const RfqActivityCard: FC<{ rfq: RfqItem; delay?: number }> = ({
  rfq,
  delay,
}) => (
  <RecordActivityCard
    entries={rfq.activity}
    actorLabels={ACTOR_LABELS}
    ariaLabel={`Activity for ${rfq.id}`}
    delay={delay}
  />
);

export default RfqActivityCard;
