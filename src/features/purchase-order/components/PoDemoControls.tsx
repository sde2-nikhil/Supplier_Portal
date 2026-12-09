import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type {
  PoDemoAction,
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import { type FC } from "react";

interface PoDemoControlsProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  busyAction: PoDemoAction | null;
  onAction: (action: PoDemoAction) => void;
}

const PoDemoControls: FC<PoDemoControlsProps> = ({
  po,
  permissions: p,
  busyAction,
  onAction,
}) => {
  const s = po.status;
  const actions: DemoAction<PoDemoAction>[] = [
    {
      id: "approve_change",
      label: "Approve change",
      enabled: !!p.pendingChange,
    },
    { id: "reject_change", label: "Reject change", enabled: !!p.pendingChange },
    {
      id: "expire",
      label: "Pass acceptance deadline",
      enabled: s === "awaiting_acceptance" && !p.respondDeadlinePassed,
    },
    {
      id: "cancel",
      label: "Cancel order",
      enabled:
        po.shipments.every((item) => item.status === "cancelled") &&
        ["awaiting_acceptance", "change_requested", "in_progress"].includes(s),
    },
    {
      id: "deliver",
      label: "Receive next shipment",
      enabled: p.quantities.inTransit > 0,
    },
    { id: "qc_pass", label: "Pass quality check", enabled: s === "received" },
    {
      id: "qc_partial",
      label: "Reject 10% in QC",
      enabled: s === "received",
    },
    {
      id: "invoice_expire",
      label: "Pass invoice deadline",
      enabled: s === "invoice_pending" && !p.invoiceDeadlinePassed,
    },
    {
      id: "invoice_extend",
      label: "Reopen invoice window",
      enabled: s === "invoice_pending" && p.invoiceDeadlinePassed,
    },
    {
      id: "invoice_approve",
      label: "Approve invoice",
      enabled: s === "invoiced",
    },
    {
      id: "invoice_reject",
      label: "Return invoice",
      enabled: s === "invoiced",
    },
    {
      id: "payment_overdue",
      label: "Pass payment due date",
      enabled: s === "payment_scheduled" && !p.paymentOverdue,
    },
    { id: "pay", label: "Release payment", enabled: s === "payment_scheduled" },
  ];

  return (
    <DemoControlsPanel
      title="Demo: act as buyer / stores / finance"
      actions={actions}
      busyAction={busyAction}
      onAction={onAction}
      hideDisabled
    />
  );
};

export default PoDemoControls;
