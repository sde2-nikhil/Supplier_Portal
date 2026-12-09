import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextLink from "@/components/ui/TextLink";
import type { InvoicePermissions, InvoiceView } from "@/features/invoice/types";
import { getPoTotals } from "@/features/purchase-order/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { getPurchaseOrderDetailsPath } from "@/utils/routes";
import { type FC } from "react";

const InvoiceSummaryCard: FC<{
  view: InvoiceView;
  permissions: InvoicePermissions;
  delay?: number;
}> = ({ view, permissions, delay }) => {
  const { po, invoice } = view;
  const billable = permissions.po.billableAmount;
  const ordered = getPoTotals(po).total;
  const difference = Math.round((billable - invoice.amount) * 100) / 100;

  return (
    <RecordSectionCard
      title="Invoice & 3-way match"
      description="Finance checks the invoice against the purchase order and the goods receipt."
      delay={delay}
    >
      <RecordFacts
        items={[
          { label: "Invoice date", value: formatDate(invoice.date) },
          { label: "Submitted", value: formatIstDateTime(invoice.submittedAt) },
          {
            label: "Purchase order",
            value: (
              <TextLink to={getPurchaseOrderDetailsPath(po.id)} viewTransition>
                {po.id}
              </TextLink>
            ),
          },
          { label: "Buyer", value: po.buyer },
          { label: "GRN", value: po.inspection?.grnNumber ?? "—" },
          {
            label: "Accepted quantity",
            value: formatQuantity(permissions.po.billableQuantity, po.unit),
          },
        ]}
      />

      <dl className="mt-5 grid gap-2 border-t border-border pt-4 text-sm tabular-nums sm:max-w-md">
        <div className="flex justify-between gap-6">
          <dt className="text-secondary-text">PO value (incl. GST)</dt>
          <dd>{formatCurrency(ordered, po.currency)}</dd>
        </div>
        <div className="flex justify-between gap-6">
          <dt className="text-secondary-text">Billable after quality check</dt>
          <dd>{formatCurrency(billable, po.currency)}</dd>
        </div>
        <div className="flex justify-between gap-6 font-semibold text-foreground">
          <dt>This invoice</dt>
          <dd>{formatCurrency(invoice.amount, po.currency)}</dd>
        </div>
        {difference > 0.009 && (
          <p className="text-xs text-secondary-text">
            {formatCurrency(difference, po.currency)} below the billable amount.
          </p>
        )}
      </dl>

      {(invoice.note || po.rejectedInvoiceNumbers.length > 0) && (
        <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
          {invoice.note && (
            <p>
              <span className="text-secondary-text">Your note: </span>
              {invoice.note}
            </p>
          )}
          {po.rejectedInvoiceNumbers.length > 0 && (
            <p>
              <span className="text-secondary-text">Returned numbers: </span>
              {po.rejectedInvoiceNumbers.join(", ")}
            </p>
          )}
        </div>
      )}
    </RecordSectionCard>
  );
};

export default InvoiceSummaryCard;
