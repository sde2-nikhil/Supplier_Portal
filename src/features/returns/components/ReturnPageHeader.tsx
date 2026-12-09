import RecordPageHeader from "@/components/record/RecordPageHeader";
import Badge from "@/components/ui/Badge";
import ReturnStatusBadge from "@/features/returns/components/ReturnStatusBadge";
import type { ReturnCase } from "@/features/returns/types";
import { getReturnPermissions, reasonLabel } from "@/features/returns/utils";
import { type FC, type ReactNode } from "react";

interface ReturnPageHeaderProps {
  record: ReturnCase;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const ReturnPageHeader: FC<ReturnPageHeaderProps> = ({
  record,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => (
  <RecordPageHeader
    eyebrow={eyebrow}
    title={record.product}
    reference={`${record.id} · ${record.purchaseOrderId}`}
    backTo={backTo}
    backLabel={backLabel}
    actions={actions}
    meta={
      <>
        <ReturnStatusBadge
          status={record.status}
          overdue={getReturnPermissions(record).responseOverdue}
        />
        <Badge tone="neutral">{reasonLabel(record.reason)}</Badge>
        {record.raisedBy === "supplier" && (
          <Badge tone="amber">Self-reported</Badge>
        )}
      </>
    }
  />
);

export default ReturnPageHeader;
