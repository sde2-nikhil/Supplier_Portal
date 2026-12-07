import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type {
  DemoBuyerAction,
  RfqItem,
  RfqPermissions,
} from "@/features/rfq/types";
import { type FC } from "react";

interface RfqDemoControlsProps {
  rfq: RfqItem;
  permissions: RfqPermissions;
  busyAction: DemoBuyerAction | null;
  onAction: (action: DemoBuyerAction) => void;
}

const RfqDemoControls: FC<RfqDemoControlsProps> = ({
  rfq,
  permissions,
  busyAction,
  onAction,
}) => {
  const active = ["submitted", "under_review", "negotiation"].includes(
    rfq.status,
  );
  const waitingOnSupplier =
    rfq.status === "negotiation" && !rfq.counterOffer?.response;

  const actions: DemoAction<DemoBuyerAction>[] = [
    {
      id: "review",
      label: "Start evaluation",
      enabled: rfq.status === "submitted",
    },
    {
      id: "counter",
      label: "Send counter-offer",
      enabled: active && !waitingOnSupplier,
    },
    {
      id: "award",
      label: "Award to me",
      enabled: active && !permissions.quoteValidityLapsed,
    },
    { id: "reject", label: "Award to other", enabled: active },
    {
      id: "expire",
      label: "Pass the deadline",
      enabled:
        !permissions.deadlinePassed &&
        !["awarded", "not_awarded", "withdrawn"].includes(rfq.status),
    },
  ];

  return (
    <DemoControlsPanel
      actions={actions}
      busyAction={busyAction}
      onAction={onAction}
    />
  );
};

export default RfqDemoControls;
