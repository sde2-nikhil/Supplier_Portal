import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Panel from "@/components/ui/Panel";
import type { AccountTransaction } from "@/features/account-statement/types";
import { cn } from "@/utils/cn";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { type FC } from "react";

interface LatestPaymentCardProps {
  payment?: AccountTransaction;
  currency: string;
  onRaiseQuery?: () => void;
}

const LatestPaymentCard: FC<LatestPaymentCardProps> = ({
  payment,
  currency,
  onRaiseQuery,
}) => {
  return (
    <Panel className="p-5 sm:p-6">
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-5",
          payment
            ? "md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:items-center md:gap-4"
            : "md:grid-cols-[minmax(0,1fr)_auto] md:items-center",
        )}
      >
        <div className="min-w-0">
          <h2 className="font-semibold text-foreground">Latest payment</h2>
          {payment ? (
            <p className="mt-1 wrap-break-word text-sm text-secondary-text">
              {payment.reference} · {formatDate(payment.date)}
            </p>
          ) : (
            <p className="mt-1 text-sm text-secondary-text">
              No payments are recorded for this account.
            </p>
          )}
        </div>

        {payment && (
          <p className="whitespace-nowrap text-right text-xl font-semibold tabular-nums text-foreground md:text-left">
            {formatCurrency(payment.debit, currency)}
          </p>
        )}

        {payment && (
          <div className="min-w-0">
            <Badge tone="neutral" dot>
              ERP posted
            </Badge>
            <p className="mt-1 text-xs text-secondary-text">
              Bank confirmation not available
            </p>
          </div>
        )}

        <Button
          type="button"
          variant="secondary"
          onClick={onRaiseQuery}
          className="justify-self-end whitespace-nowrap"
        >
          Raise a query
        </Button>
      </div>
    </Panel>
  );
};

export default LatestPaymentCard;
