import CurrencyTag from "@/components/common/CurrencyTag";
import DeadlineChip from "@/components/common/DeadlineChip";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import PoStatusBadge from "@/features/purchase-order/components/PoStatusBadge";
import type {
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import { type FC, type ReactNode } from "react";

interface PoPageHeaderProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  now: number;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const getActiveDeadline = (po: PurchaseOrderItem, p: PoPermissions) => {
  if (po.status === "awaiting_acceptance") return p.respondDeadline;
  if (p.canCreateShipment)
    return p.deliveryOverdue ? p.shipWindowEnd : p.deliveryDeadline;
  if (po.status === "invoice_pending") return p.invoiceDeadline;
  return null;
};

const PoPageHeader: FC<PoPageHeaderProps> = ({
  po,
  permissions,
  now,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => {
  const deadline = getActiveDeadline(po, permissions);

  return (
    <RecordPageHeader
      eyebrow={eyebrow}
      title={po.product}
      reference={po.revision > 1 ? `${po.id} · Rev ${po.revision}` : po.id}
      backTo={backTo}
      backLabel={backLabel}
      actions={actions}
      meta={
        <>
          <PoStatusBadge status={permissions.displayStatus} />
          {deadline && <DeadlineChip deadline={deadline} now={now} />}
          <CurrencyTag currency={po.currency} />
        </>
      }
    />
  );
};

export default PoPageHeader;
