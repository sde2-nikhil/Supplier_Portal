import Button from "@/components/ui/Button";
import { WrenchIcon } from "@/components/ui/icons";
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

  const actions: { id: DemoBuyerAction; label: string; enabled: boolean }[] = [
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
    <aside
      aria-label="Demo buyer controls"
      className="animate-fade-up rounded-2xl border border-dashed border-warning-border bg-warning-surface/40 p-4"
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <WrenchIcon aria-hidden="true" className="size-4" />
        Demo: act as the buyer
      </p>
      <p className="mt-1 text-xs text-secondary-text">
        Simulates buyer-side events so you can walk through the full flow. Not
        shown in production.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant="secondary"
            className="h-9 px-3 text-xs"
            disabled={!action.enabled || busyAction !== null}
            loading={busyAction === action.id}
            onClick={() => onAction(action.id)}
          >
            {action.label}
          </Button>
        ))}
      </div>
    </aside>
  );
};

export default RfqDemoControls;
