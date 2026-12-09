import Badge from "@/components/ui/Badge";
import type { InvoiceStatus } from "@/features/invoice/types";
import { getInvoiceStatusMeta } from "@/features/invoice/utils";
import { type FC } from "react";

const InvoiceStatusBadge: FC<{
  status: InvoiceStatus;
  overdue?: boolean;
  className?: string;
}> = ({ status, overdue = false, className }) => {
  const meta = getInvoiceStatusMeta(status);
  return (
    <Badge tone={overdue ? "danger" : meta.tone} dot className={className}>
      {overdue ? "Payment overdue" : meta.label}
    </Badge>
  );
};

export default InvoiceStatusBadge;
