import { CheckCircleIcon } from "@/assets/icons/icons";
import Arrow from "@/components/icons/Arrow";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import type { RecordTone } from "@/components/record/types";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import type { TransactionView } from "@/features/account-statement/types";
import { formatSigned, netAmount } from "@/features/account-statement/utils";
import { toInvoiceId } from "@/features/invoice/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import {
  getInvoiceDetailsPath,
  getReconciliationCreatePath,
  getReconciliationDetailsPath,
  getReturnDetailsPath,
} from "@/utils/routes";
import { type FC, type ReactNode } from "react";

interface TransactionStatusHeroProps {
  view: TransactionView;
  busy: boolean;
  onConfirmReceipt: () => void;
}

const TransactionStatusHero: FC<TransactionStatusHeroProps> = ({
  view,
  busy,
  onConfirmReceipt,
}) => {
  const { transaction: t, status, currency, openQuery } = view;
  const money = (value: number) => formatCurrency(value, currency);
  const queryPath = getReconciliationCreatePath({ txn: t.id });

  let tone: RecordTone = "neutral";
  let headline = "";
  let description: ReactNode = "";
  let note: ReactNode = null;
  let actions: ReactNode = null;

  const queryLink = openQuery ? (
    <ButtonLink
      to={getReconciliationDetailsPath(openQuery.id)}
      variant="secondary"
      viewTransition
    >
      View query {openQuery.id}
    </ButtonLink>
  ) : null;

  switch (status) {
    case "unpaid":
    case "partially_paid":
      tone = "warning";
      headline = status === "unpaid" ? "Awaiting payment" : "Partly paid";
      description = `${money(view.outstanding)} of ${money(view.amount)} is still to come from ARB.`;
      note = t.dueDate && (
        <RecordHeroNote>Due {formatDate(t.dueDate)}</RecordHeroNote>
      );
      break;
    case "overdue":
      tone = "danger";
      headline = `Payment is ${view.daysOverdue} day${view.daysOverdue === 1 ? "" : "s"} overdue`;
      description = `ARB should have paid ${money(view.outstanding)} by ${formatDate(t.dueDate)}. Raise a query if finance hasn't told you why.`;
      note = (
        <RecordHeroNote tone="danger">
          Was due {formatDate(t.dueDate)} · {money(view.settled)} received so
          far
        </RecordHeroNote>
      );
      break;
    case "paid":
      tone = "success";
      headline = "Paid in full";
      description = `ARB settled all ${money(view.amount)} through ${view.lines.length} entr${view.lines.length === 1 ? "y" : "ies"}.`;
      break;
    case "posted":
      tone = "attention";
      headline = "Did this payment reach your bank?";
      description =
        "ARB posted it in its ledger. Confirm receipt so both books agree — or tell us it never arrived.";
      note = t.bankReference && (
        <RecordHeroNote>
          {t.bankReference} · value date {formatDate(t.date)}
        </RecordHeroNote>
      );
      break;
    case "receipt_confirmed":
      tone = "success";
      headline = "Payment received";
      description = "You confirmed this payment reached your bank account.";
      note = t.receiptConfirmedAt && (
        <RecordHeroNote>
          Confirmed {formatIstDateTime(t.receiptConfirmedAt)}
        </RecordHeroNote>
      );
      break;
    case "applied":
      tone = t.type === "adjustment" ? "success" : "neutral";
      headline =
        t.type === "adjustment"
          ? "Adjustment posted"
          : `Deducted from ${view.lines[0]?.label ?? t.appliedTo ?? "an invoice"}`;
      description =
        t.type === "adjustment"
          ? `Agreed through reconciliation ${t.reconciliationId ?? ""}. It changed your balance by ${formatSigned(netAmount(t), currency)}.`
          : `ARB reduced what it owes you by ${money(view.amount)}. Dispute it if you don't agree.`;
      break;
    case "unapplied":
      tone = "amber";
      headline = "Debit note not yet applied";
      description = "ARB will offset it against your next open invoice.";
      break;
  }

  if (openQuery) {
    note = (
      <>
        {note}
        <RecordHeroNote tone="lock">
          Under query in {openQuery.id} — actions are paused until it's settled.
        </RecordHeroNote>
      </>
    );
  }

  switch (t.type) {
    case "purchase_invoice":
      actions = (
        <>
          {t.purchaseOrderId && (
            <ButtonLink
              to={getInvoiceDetailsPath(toInvoiceId(t.purchaseOrderId))}
              variant="secondary"
              viewTransition
            >
              Open invoice
            </ButtonLink>
          )}
          {queryLink ?? (
            <ButtonLink
              to={queryPath}
              variant={status === "overdue" ? "primary" : "secondary"}
              viewTransition
              className="group"
            >
              {status === "overdue" ? "Chase payment" : "Raise a query"}
              {status === "overdue" && <Arrow />}
            </ButtonLink>
          )}
        </>
      );
      break;
    case "payment":
      actions =
        queryLink ??
        (status === "posted" ? (
          <>
            <ButtonLink to={queryPath} variant="secondary" viewTransition>
              Not received
            </ButtonLink>
            <Button onClick={onConfirmReceipt} loading={busy}>
              <CheckCircleIcon className="size-4" />
              Confirm receipt
            </Button>
          </>
        ) : null);
      break;
    case "debit_note":
      actions = (
        <>
          {t.returnId && (
            <ButtonLink
              to={getReturnDetailsPath(t.returnId)}
              variant="secondary"
              viewTransition
            >
              Open return case
            </ButtonLink>
          )}
          {queryLink ?? (
            <ButtonLink to={queryPath} viewTransition className="group">
              Dispute debit note
              <Arrow />
            </ButtonLink>
          )}
        </>
      );
      break;
    case "adjustment":
      actions = t.reconciliationId ? (
        <ButtonLink
          to={getReconciliationDetailsPath(t.reconciliationId)}
          variant="secondary"
          viewTransition
        >
          Open {t.reconciliationId}
        </ButtonLink>
      ) : null;
      break;
  }

  return (
    <RecordStatusHero
      tone={tone}
      headline={headline}
      description={description}
      actions={actions}
    >
      {note}
    </RecordStatusHero>
  );
};

export default TransactionStatusHero;
