import { ArrowRightIcon, PlusIcon } from "@/assets/icons/icons";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Skeleton from "@/components/skeleton/Skeleton";
import ButtonLink from "@/components/ui/ButtonLink";
import type { PurchaseOrderItem } from "@/features/purchase-order/types";
import ReturnStatusBadge from "@/features/returns/components/ReturnStatusBadge";
import { returnsService } from "@/features/returns/returns.service";
import { getReturnPermissions, reasonLabel } from "@/features/returns/utils";
import { useRecordDetails } from "@/hooks/useRecordDetails";
import { formatQuantity } from "@/utils/format.utils";
import { getReturnCreatePath, getReturnDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { Link } from "react-router-dom";

const loadReturns = (poId: string, signal: AbortSignal) =>
  returnsService.getReturnsForPo(poId, signal);
const never = () => false;

interface PoReturnsCardProps {
  po: PurchaseOrderItem;
  delay?: number;
}

const PoReturnsCard: FC<PoReturnsCardProps> = ({ po, delay }) => {
  const { state, retry } = useRecordDetails(
    po.id,
    loadReturns,
    never,
    "We couldn't load return cases for this order.",
  );
  const cases = state.status === "success" ? state.record : [];
  const canRaise = po.received > 0;

  if (state.status === "success" && cases.length === 0 && !canRaise)
    return null;

  return (
    <RecordSectionCard
      id="po-returns"
      title="Returns on this order"
      description="Quality rejections and delivery discrepancies."
      delay={delay}
      bodyClassName="p-0"
      actions={
        canRaise && (
          <ButtonLink
            to={getReturnCreatePath(po.id)}
            variant="secondary"
            viewTransition
          >
            <PlusIcon className="size-4" />
            Raise return
          </ButtonLink>
        )
      }
    >
      {state.status === "loading" && (
        <div className="space-y-2 p-5" aria-busy="true">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      )}

      {state.status === "error" && (
        <p className="p-5 text-sm text-secondary-text">
          {state.message}{" "}
          <button
            type="button"
            onClick={retry}
            className="font-medium text-foreground underline"
          >
            Retry
          </button>
        </p>
      )}

      {state.status === "success" && cases.length === 0 && (
        <p className="p-5 text-sm text-secondary-text">
          No return cases on {po.id}.
        </p>
      )}

      {cases.length > 0 && (
        <ul className="divide-y divide-border">
          {cases.map((record, index) => (
            <li
              key={record.id}
              style={{ animationDelay: `${index * 40}ms` }}
              className="group relative animate-fade-up px-5 py-3 transition-colors hover:bg-hover"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    to={getReturnDetailsPath(record.id)}
                    viewTransition
                    className="text-sm font-semibold text-foreground after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-foreground"
                  >
                    {record.id}
                  </Link>
                  <p className="mt-0.5 text-xs text-secondary-text">
                    {reasonLabel(record.reason)} ·{" "}
                    {formatQuantity(record.quantity, record.unit)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ReturnStatusBadge
                    status={record.status}
                    overdue={getReturnPermissions(record).responseOverdue}
                  />
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="size-4 text-secondary-text transition-transform group-hover:translate-x-0.5"
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </RecordSectionCard>
  );
};

export default PoReturnsCard;
