import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type {
  InvoiceDemoAction,
  InvoicePermissions,
  InvoiceView,
} from "@/features/invoice/types";
import { type FC } from "react";

interface InvoiceDemoControlsProps {
  view: InvoiceView;
  permissions: InvoicePermissions;
  busyAction: InvoiceDemoAction | null;
  onAction: (action: InvoiceDemoAction) => void;
}

const InvoiceDemoControls: FC<InvoiceDemoControlsProps> = ({
  view,
  permissions: p,
  busyAction,
  onAction,
}) => {
  const reopenable =
    view.status === "correction_required" || view.status === "withdrawn";

  const actions: DemoAction<InvoiceDemoAction>[] = [
    {
      id: "invoice_approve",
      label: "Approve invoice",
      enabled: view.status === "under_review",
    },
    {
      id: "invoice_reject",
      label: "Return invoice",
      enabled: view.status === "under_review",
    },
    {
      id: "invoice_expire",
      label: "Pass invoice deadline",
      enabled: reopenable && !p.po.invoiceDeadlinePassed,
    },
    {
      id: "invoice_extend",
      label: "Reopen invoice window",
      enabled: reopenable && p.po.invoiceDeadlinePassed,
    },
    {
      id: "payment_overdue",
      label: "Pass payment due date",
      enabled: view.status === "payment_scheduled" && !p.paymentOverdue,
    },
    {
      id: "pay",
      label: "Release payment",
      enabled: view.status === "payment_scheduled",
    },
  ];

  return (
    <DemoControlsPanel
      title="Demo: act as buyer finance"
      description="Simulates the buyer's accounts team so you can walk through review, correction and payment. Not shown in production."
      actions={actions}
      busyAction={busyAction}
      onAction={onAction}
      hideDisabled
    />
  );
};

export default InvoiceDemoControls;
