import AttachmentList from "@/components/common/AttachmentList";
import DownloadButton from "@/components/common/DownloadButton";
import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import { CubeIcon } from "@/components/ui/icons";
import TextLink from "@/components/ui/TextLink";
import type { PurchaseOrderItem } from "@/features/purchase-order/types";
import {
  downloadPoCopy,
  downloadPoDocument,
  getPoTotals,
} from "@/features/purchase-order/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { getRfqDetailsPath } from "@/utils/routes";
import { type FC } from "react";

const PoOrderSummaryCard: FC<{ po: PurchaseOrderItem; delay?: number }> = ({
  po,
  delay,
}) => {
  const totals = getPoTotals(po);

  return (
    <RecordSectionCard
      title="Order details"
      description={`Issued ${formatIstDateTime(po.issuedAt)}`}
      delay={delay}
      actions={
        <DownloadButton
          label={`PO copy${po.revision > 1 ? ` (rev ${po.revision})` : ""}`}
          onDownload={() => downloadPoCopy(po)}
        />
      }
    >
      <div className="flex flex-col gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-center">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-hover">
          <CubeIcon aria-hidden="true" className="size-6 text-foreground" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="wrap-break-word font-medium text-foreground">
            {po.product}
          </p>
          <p className="mt-0.5 text-sm text-secondary-text">
            {formatQuantity(po.quantity, po.unit)} ×{" "}
            {formatCurrency(po.unitPrice, po.currency)}
          </p>
        </div>
        <dl className="grid min-w-48 gap-1 text-sm tabular-nums">
          <div className="flex justify-between gap-6">
            <dt className="text-secondary-text">Subtotal</dt>
            <dd>{formatCurrency(totals.subtotal, po.currency)}</dd>
          </div>
          <div className="flex justify-between gap-6">
            <dt className="text-secondary-text">GST {po.taxRate}%</dt>
            <dd>{formatCurrency(totals.tax, po.currency)}</dd>
          </div>
          <div className="flex justify-between gap-6 border-t border-border pt-1 font-semibold text-foreground">
            <dt>Total</dt>
            <dd>{formatCurrency(totals.total, po.currency)}</dd>
          </div>
        </dl>
      </div>

      <RecordFacts
        className="mt-5"
        items={[
          { label: "Buyer", value: po.buyer },
          { label: "Delivery date", value: formatDate(po.deliveryDate) },
          { label: "Delivery destination", value: po.deliveryDestination },
          { label: "Payment terms", value: po.paymentTerms },
          {
            label: "Source RFQ",
            value: po.rfqId ? (
              <TextLink to={getRfqDetailsPath(po.rfqId)} viewTransition>
                {po.rfqId}
              </TextLink>
            ) : null,
          },
          {
            label: "Your commitment",
            value: po.acceptance
              ? `Dispatch ${formatDate(po.acceptance.promisedDispatchDate)} · Arrive ${formatDate(po.acceptance.expectedArrivalDate)}`
              : null,
          },
          { label: "Buyer notes", value: po.buyerNotes, wide: true },
          {
            label: "Your acceptance note",
            value: po.acceptance?.note,
            wide: true,
          },
        ]}
      />

      <h3 className="mt-6 text-sm font-semibold text-foreground">Documents</h3>
      <AttachmentList
        className="mt-2"
        files={[...po.documents, ...(po.acceptance?.documents ?? [])]}
        onDownload={(file) => downloadPoDocument(po, file)}
        emptyText="No documents attached."
      />
    </RecordSectionCard>
  );
};

export default PoOrderSummaryCard;
