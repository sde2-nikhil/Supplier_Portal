import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import type {
  PoChangeRequest,
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  changeFieldLabel,
  formatChangeValue,
} from "@/features/purchase-order/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC } from "react";

const OUTCOME: Record<
  NonNullable<PoChangeRequest["response"]>["outcome"] | "pending",
  { label: string; tone: "amber" | "success" | "danger" | "neutral" }
> = {
  pending: { label: "Waiting for buyer", tone: "amber" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  withdrawn: { label: "Withdrawn", tone: "neutral" },
};

interface PoChangeRequestsCardProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  busy: boolean;
  onWithdraw: () => void;
  delay?: number;
}

const PoChangeRequestsCard: FC<PoChangeRequestsCardProps> = ({
  po,
  permissions,
  busy,
  onWithdraw,
  delay,
}) => {
  if (po.changeRequests.length === 0) return null;
  const requests = [...po.changeRequests].reverse();

  return (
    <RecordSectionCard
      id="po-changes"
      title="Change requests"
      delay={delay}
      className={
        permissions.pendingChange ? "border-warning-border" : undefined
      }
    >
      <ul className="space-y-4">
        {requests.map((change) => {
          const outcome = OUTCOME[change.response?.outcome ?? "pending"];
          return (
            <li key={change.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-foreground">
                  {changeFieldLabel(change.field)}
                  {change.stage === "fulfilment" && " (extension)"}
                </p>
                <Badge tone={outcome.tone} dot>
                  {outcome.label}
                </Badge>
              </div>
              <p className="mt-2 text-sm">
                <span className="text-secondary-text line-through">
                  {formatChangeValue(po, change.field, change.currentValue)}
                </span>
                <span aria-hidden="true" className="mx-2 text-secondary-text">
                  →
                </span>
                <span className="font-medium text-foreground">
                  {formatChangeValue(po, change.field, change.proposedValue)}
                </span>
              </p>
              <p className="mt-2 text-sm text-secondary-text">
                {change.reason}
              </p>
              <p className="mt-2 text-xs text-secondary-text">
                Requested {formatIstDateTime(change.requestedAt)}
                {change.response &&
                  ` · ${outcome.label} ${formatIstDateTime(change.response.at)}`}
              </p>
              {change.response?.note && (
                <p className="mt-1 text-sm text-foreground">
                  Buyer: {change.response.note}
                </p>
              )}
              {!change.response && permissions.canWithdrawChange && (
                <Button
                  variant="secondary"
                  className="mt-3 h-9 px-3 text-xs"
                  disabled={busy}
                  onClick={onWithdraw}
                >
                  Withdraw request
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </RecordSectionCard>
  );
};

export default PoChangeRequestsCard;
