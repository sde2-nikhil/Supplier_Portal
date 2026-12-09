import ButtonLink from "@/components/ui/ButtonLink";
import Panel from "@/components/ui/Panel";
import TextLink from "@/components/ui/TextLink";
import TransactionStatusBadge from "@/features/account-statement/components/TransactionStatusBadge";
import type { TransactionView } from "@/features/account-statement/types";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import {
  getAccountTransactionPath,
  getReconciliationCreatePath,
  getReconciliationDetailsPath,
} from "@/utils/routes";
import { type FC } from "react";

interface LatestPaymentCardProps {
  view?: TransactionView;
  companyId?: string;
}

const LatestPaymentCard: FC<LatestPaymentCardProps> = ({ view, companyId }) => {
  const payment = view?.transaction;

  if (!view || !payment)
    return (
      <Panel className="p-5 sm:p-6">
        <h2 className="font-semibold text-foreground">Latest payment</h2>
        <p className="mt-1 text-sm text-secondary-text">
          No payments are recorded for this account.
        </p>
        <ButtonLink
          to={getReconciliationCreatePath({ company: companyId })}
          variant="secondary"
          viewTransition
          className="mt-4"
        >
          Expecting one? Report a difference
        </ButtonLink>
      </Panel>
    );

  const allocation =
    view.lines.length === 0
      ? "Not yet allocated to an invoice"
      : `Settles ${view.lines.length} invoice${view.lines.length === 1 ? "" : "s"}${
          view.outstanding > 0
            ? ` · ${formatCurrency(view.outstanding, view.currency)} unallocated`
            : ""
        }`;

  return (
    <Panel className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-semibold text-foreground">Latest payment</h2>
          <p className="mt-1 wrap-break-word text-sm text-secondary-text">
            {payment.reference} · {formatDate(payment.date)}
          </p>
        </div>
        <p className="whitespace-nowrap text-xl font-semibold tabular-nums text-foreground">
          {formatCurrency(view.amount, view.currency)}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
        <TransactionStatusBadge status={view.status} />
        <span className="text-xs text-secondary-text">{allocation}</span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {view.openQuery ? (
          <TextLink
            to={getReconciliationDetailsPath(view.openQuery.id)}
            viewTransition
            className="text-sm"
          >
            Under query in {view.openQuery.id}
          </TextLink>
        ) : view.status === "posted" ? (
          <TextLink
            to={getReconciliationCreatePath({ txn: payment.id })}
            viewTransition
            className="text-sm"
          >
            Didn't receive it?
          </TextLink>
        ) : (
          <span />
        )}
        <ButtonLink
          to={getAccountTransactionPath(payment.id)}
          variant={view.status === "posted" ? "primary" : "secondary"}
          viewTransition
        >
          {view.status === "posted" ? "Confirm receipt" : "View payment"}
        </ButtonLink>
      </div>
    </Panel>
  );
};

export default LatestPaymentCard;
