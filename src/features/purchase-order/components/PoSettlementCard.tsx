import AttachmentList from "@/components/common/AttachmentList";
import DownloadButton from "@/components/common/DownloadButton";
import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import { ReturnIcon, ReceiptIcon } from "@/assets/icons/icons";
import type {
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  downloadGrn,
  downloadInvoiceCopy,
  downloadPaymentAdvice,
  downloadPoDocument,
  getPoTotals,
} from "@/features/purchase-order/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { getInvoiceDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { toInvoiceId } from "@/features/invoice/utils";

interface PoSettlementCardProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  busy: boolean;
  onChooseReplacement: () => void;
  onChooseCreditNote: () => void;
  delay?: number;
}

const INVOICE_BADGE = {
  submitted: { label: "Under review", tone: "info" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Returned", tone: "danger" },
  withdrawn: { label: "Withdrawn", tone: "neutral" },
} as const;

const PoSettlementCard: FC<PoSettlementCardProps> = ({
  po,
  permissions,
  busy,
  onChooseReplacement,
  onChooseCreditNote,
  delay,
}) => {
  const { inspection, invoice, payment } = po;
  if (!inspection && !invoice && !payment) return null;

  return (
    <RecordSectionCard
      id="po-settlement"
      title="Receipt, invoice & payment"
      delay={delay}
      className={
        permissions.needsRejectionDecision ? "border-danger-border" : undefined
      }
    >
      <div className="space-y-6">
        {inspection && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                Goods receipt {inspection.grnNumber}
              </h3>
              <DownloadButton label="GRN" onDownload={() => downloadGrn(po)} />
            </div>
            <RecordFacts
              className="mt-3"
              items={[
                {
                  label: "Accepted",
                  value: formatQuantity(inspection.acceptedQuantity, po.unit),
                },
                {
                  label: "Rejected",
                  value: formatQuantity(inspection.rejectedQuantity, po.unit),
                },
                { label: "Inspected", value: formatIstDateTime(inspection.at) },
                {
                  label: "Resolution",
                  value:
                    inspection.resolution === "credit_note"
                      ? "Credit note — invoice accepted quantity only"
                      : inspection.rejectedQuantity > 0
                        ? "Waiting for your decision"
                        : "Not needed",
                },
                { label: "Inspector note", value: inspection.note, wide: true },
              ]}
            />

            {permissions.needsRejectionDecision && (
              <div className="mt-4 rounded-xl border border-danger-border bg-danger-surface/40 p-4">
                <p className="text-sm font-medium text-foreground">
                  {formatQuantity(inspection.rejectedQuantity, po.unit)} were
                  rejected. How do you want to settle?
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Button
                    variant="secondary"
                    className="h-auto flex-col items-start gap-1 py-3 text-left"
                    disabled={busy}
                    onClick={onChooseReplacement}
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      <ReturnIcon aria-hidden="true" className="size-4" />
                      Ship replacements
                    </span>
                    <span className="text-xs font-normal text-secondary-text">
                      Re-ship {inspection.rejectedQuantity} {po.unit}, then
                      invoice the full order.
                    </span>
                  </Button>
                  <Button
                    variant="secondary"
                    className="h-auto flex-col items-start gap-1 py-3 text-left"
                    disabled={busy}
                    onClick={onChooseCreditNote}
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      <ReceiptIcon aria-hidden="true" className="size-4" />
                      Credit note
                    </span>
                    <span className="text-xs font-normal text-secondary-text">
                      Invoice {inspection.acceptedQuantity} {po.unit} (
                      {formatCurrency(
                        getPoTotals(po, inspection.acceptedQuantity).total,
                        po.currency,
                      )}
                      ) now.
                    </span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {invoice && (
          <div className="border-t border-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                Invoice {invoice.number}
                <Badge tone={INVOICE_BADGE[invoice.status].tone} dot>
                  {INVOICE_BADGE[invoice.status].label}
                </Badge>
              </h3>
              <div className="flex gap-2">
                <DownloadButton
                  label="Invoice"
                  onDownload={() => downloadInvoiceCopy(po)}
                />
                <ButtonLink
                  to={getInvoiceDetailsPath(toInvoiceId(po.id))}
                  variant="secondary"
                  viewTransition
                >
                  Open invoice
                </ButtonLink>
              </div>
            </div>
            <RecordFacts
              className="mt-3"
              items={[
                {
                  label: "Amount",
                  value: formatCurrency(invoice.amount, po.currency),
                },
                { label: "Invoice date", value: formatDate(invoice.date) },
                {
                  label: "Submitted",
                  value: formatIstDateTime(invoice.submittedAt),
                },
                {
                  label: "Returned because",
                  value: invoice.rejectionReason,
                },
              ]}
            />
            <AttachmentList
              className="mt-3"
              files={invoice.documents}
              onDownload={(file) => downloadPoDocument(po, file)}
            />
          </div>
        )}

        {payment && (
          <div className="border-t border-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                Payment
                <Badge
                  tone={
                    payment.paidAt
                      ? "success"
                      : permissions.paymentOverdue
                        ? "danger"
                        : "info"
                  }
                  dot
                >
                  {payment.paidAt
                    ? "Paid"
                    : permissions.paymentOverdue
                      ? "Overdue"
                      : "Scheduled"}
                </Badge>
              </h3>
              <DownloadButton
                label="Payment advice"
                onDownload={() => downloadPaymentAdvice(po)}
              />
            </div>
            <RecordFacts
              className="mt-3"
              items={[
                {
                  label: "Amount",
                  value: formatCurrency(payment.amount, po.currency),
                },
                { label: "Due date", value: formatDate(payment.dueDate) },
                {
                  label: "Paid on",
                  value: payment.paidAt
                    ? formatIstDateTime(payment.paidAt)
                    : null,
                },
                { label: "Bank reference", value: payment.reference },
                {
                  label: "Reminder sent",
                  value: payment.remindedAt
                    ? formatIstDateTime(payment.remindedAt)
                    : null,
                },
              ]}
            />
          </div>
        )}
      </div>
    </RecordSectionCard>
  );
};

export default PoSettlementCard;
