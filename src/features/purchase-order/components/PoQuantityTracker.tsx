import RecordSectionCard from "@/components/record/RecordSectionCard";
import type {
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import { cn } from "@/utils/cn";
import { formatCount } from "@/utils/format.utils";
import { type FC } from "react";

interface PoQuantityTrackerProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  delay?: number;
}

const PoQuantityTracker: FC<PoQuantityTrackerProps> = ({
  po,
  permissions,
  delay,
}) => {
  const { ordered, goodReceived, inTransit, remaining } =
    permissions.quantities;
  const pct = (value: number) => (ordered > 0 ? (value / ordered) * 100 : 0);

  const rows = [
    { label: "Received", value: goodReceived, color: "bg-success-border" },
    { label: "In transit", value: inTransit, color: "bg-info-border" },
    {
      label: "To ship",
      value: remaining,
      color: permissions.deliveryOverdue ? "bg-danger-border" : "bg-border",
    },
  ];

  return (
    <RecordSectionCard
      title="Quantity"
      description={`${formatCount(ordered)} ${po.unit} ordered`}
      delay={delay}
    >
      <div
        role="img"
        aria-label={`${goodReceived} received, ${inTransit} in transit, ${remaining} to ship`}
        className="flex h-3 overflow-hidden rounded-full bg-hover"
      >
        {rows.map((row) => (
          <span
            key={row.label}
            className={cn("h-full transition-[width] duration-700", row.color)}
            style={{ width: `${pct(row.value)}%` }}
          />
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {rows.map((row) => (
          <div key={row.label} className="rounded-lg border border-border p-2">
            <dd className="text-lg font-semibold tabular-nums text-foreground">
              {formatCount(row.value)}
            </dd>
            <dt className="flex items-center justify-center gap-1.5 text-xs text-secondary-text">
              <span
                aria-hidden="true"
                className={cn("size-2 rounded-full", row.color)}
              />
              {row.label}
            </dt>
          </div>
        ))}
      </dl>
      {po.inspection && (
        <p className="mt-3 text-xs text-secondary-text">
          Quality check: {formatCount(po.inspection.acceptedQuantity)} accepted
          {po.inspection.rejectedQuantity > 0 &&
            ` · ${formatCount(po.inspection.rejectedQuantity)} rejected`}
        </p>
      )}
      {po.replacedQuantity > 0 && (
        <p className="mt-1 text-xs text-secondary-text">
          {formatCount(po.replacedQuantity)} {po.unit} sent back for
          replacement.
        </p>
      )}
    </RecordSectionCard>
  );
};

export default PoQuantityTracker;
