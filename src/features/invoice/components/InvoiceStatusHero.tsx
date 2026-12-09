import { BellIcon } from "@/assets/icons/icons";
import DownloadButton from "@/components/common/DownloadButton";
import Arrow from "@/components/icons/Arrow";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import type { InvoicePermissions, InvoiceView } from "@/features/invoice/types";
import {
  downloadInvoiceSummary,
  getInvoiceStatusMeta,
} from "@/features/invoice/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { getInvoiceActionPath } from "@/utils/routes";
import { type FC } from "react";

interface InvoiceStatusHeroProps {
  view: InvoiceView;
  permissions: InvoicePermissions;
  busy: boolean;
  reminding: boolean;
  onWithdraw: () => void;
  onRemind: () => void;
}

const InvoiceStatusHero: FC<InvoiceStatusHeroProps> = ({
  view,
  permissions: p,
  busy,
  reminding,
  onWithdraw,
  onRemind,
}) => {
  const meta = getInvoiceStatusMeta(view.status);
  const { invoice, po } = view;
  const overdue = view.status === "payment_scheduled" && p.paymentOverdue;
  const reopenable =
    view.status === "correction_required" || view.status === "withdrawn";

  return (
    <RecordStatusHero
      tone={overdue ? "danger" : meta.tone}
      headline={overdue ? "Payment is overdue" : meta.headline}
      description={
        overdue
          ? "The due date has passed. Send finance a reminder — it includes the invoice and the due date."
          : meta.description
      }
      actions={
        <>
          {p.canWithdraw && (
            <Button variant="secondary" onClick={onWithdraw} disabled={busy}>
              Withdraw invoice
            </Button>
          )}
          {overdue && (
            <Button
              onClick={onRemind}
              disabled={busy || !p.canRemind}
              loading={reminding}
            >
              <BellIcon className="size-4" />
              {p.canRemind ? "Send reminder" : "Reminder sent"}
            </Button>
          )}
          {p.canResubmit && (
            <ButtonLink
              to={getInvoiceActionPath(view.id, "resubmit")}
              viewTransition
              className="group"
            >
              Re-issue invoice
              <Arrow />
            </ButtonLink>
          )}
          <DownloadButton
            label="Summary"
            variant={p.canResubmit || overdue ? "secondary" : "primary"}
            onDownload={() => downloadInvoiceSummary(view)}
          />
        </>
      }
    >
      {view.status === "correction_required" && invoice.rejectionReason && (
        <RecordHeroNote tone="danger">
          Finance: “{invoice.rejectionReason}”
        </RecordHeroNote>
      )}
      {view.status === "withdrawn" && invoice.withdrawnAt && (
        <RecordHeroNote>
          Withdrawn on {formatIstDateTime(invoice.withdrawnAt)}.
        </RecordHeroNote>
      )}
      {reopenable &&
        (p.lockedReason ? (
          <RecordHeroNote tone="lock">{p.lockedReason}</RecordHeroNote>
        ) : (
          p.po.invoiceDeadline && (
            <RecordHeroNote>
              Re-issue by {formatIstDateTime(p.po.invoiceDeadline)}.
            </RecordHeroNote>
          )
        ))}
      {view.status === "under_review" && (
        <RecordHeroNote>
          Submitted {formatIstDateTime(invoice.submittedAt)}. You can withdraw
          it while it's under review.
        </RecordHeroNote>
      )}
      {view.status === "payment_scheduled" && po.payment && (
        <RecordHeroNote tone={overdue ? "danger" : "default"}>
          {formatCurrency(po.payment.amount, po.currency)} due on{" "}
          {formatDate(po.payment.dueDate)}
          {po.payment.remindedAt &&
            ` · reminder sent ${formatIstDateTime(po.payment.remindedAt)}`}
          .
        </RecordHeroNote>
      )}
      {view.status === "paid" && po.payment?.paidAt && (
        <RecordHeroNote>
          Paid {formatIstDateTime(po.payment.paidAt)}
          {po.payment.reference && ` · bank reference ${po.payment.reference}`}.
        </RecordHeroNote>
      )}
    </RecordStatusHero>
  );
};

export default InvoiceStatusHero;
