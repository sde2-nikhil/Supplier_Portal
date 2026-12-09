import RecordPageHeader from "@/components/record/RecordPageHeader";
import InvoiceStatusBadge from "@/features/invoice/components/InvoiceStatusBadge";
import type { InvoiceView } from "@/features/invoice/types";
import { getPoPermissions } from "@/features/purchase-order/utils";
import { formatCurrency } from "@/utils/format.utils";
import { type FC, type ReactNode } from "react";

interface InvoicePageHeaderProps {
  view: InvoiceView;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const InvoicePageHeader: FC<InvoicePageHeaderProps> = ({
  view,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => (
  <RecordPageHeader
    eyebrow={eyebrow}
    title={view.invoice.number}
    reference={`${view.id} · ${view.po.id}`}
    backTo={backTo}
    backLabel={backLabel}
    actions={actions}
    meta={
      <>
        <InvoiceStatusBadge
          status={view.status}
          overdue={
            view.status === "payment_scheduled" &&
            getPoPermissions(view.po).paymentOverdue
          }
        />
        <span className="tabular-nums">
          {formatCurrency(view.invoice.amount, view.po.currency)}
        </span>
        <span className="truncate">{view.po.product}</span>
      </>
    }
  />
);

export default InvoicePageHeader;
