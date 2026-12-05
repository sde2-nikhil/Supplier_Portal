import AttachmentList from "@/components/common/AttachmentList";
import DetailField from "@/components/common/DetailField";
import DownloadButton from "@/components/common/DownloadButton";
import { RFQ_CATEGORY_OPTIONS } from "@/features/rfq/constants";
import RfqSectionCard from "@/features/rfq/components/RfqSectionCard";
import type { RfqItem } from "@/features/rfq/types";
import {
  downloadBuyerAttachment,
  downloadRfqBrief,
  getOptionLabel,
  getRfqDeadline,
} from "@/features/rfq/utils";
import { formatCurrencyName } from "@/utils/currency.utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { downloadFile } from "@/utils/download.utils";
import { formatDate, formatQuantity } from "@/utils/format.utils";
import { type FC } from "react";

const RfqRequirementCard: FC<{ rfq: RfqItem; delay?: number }> = ({
  rfq,
  delay,
}) => (
  <RfqSectionCard
    title="Requirement"
    description={`Received ${formatDate(rfq.createdAt)} from ${rfq.buyer || "the buyer"}`}
    delay={delay}
    actions={
      <DownloadButton
        label="Download RFQ"
        onDownload={() => downloadRfqBrief(rfq)}
      />
    }
  >
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      <DetailField
        label="Product"
        value={rfq.productName || rfq.requirement}
        className="sm:col-span-2 lg:col-span-3"
      />
      <DetailField
        label="Quantity"
        value={formatQuantity(rfq.quantity, rfq.unit)}
      />
      <DetailField
        label="Quote currency"
        value={formatCurrencyName(rfq.currency)}
      />
      <DetailField
        label="Category"
        value={getOptionLabel(
          RFQ_CATEGORY_OPTIONS,
          rfq.category,
          rfq.category ?? "",
        )}
      />
      <DetailField
        label="Quotation deadline"
        value={formatIstDateTime(getRfqDeadline(rfq))}
      />
      <DetailField
        label="Required by"
        value={rfq.requiredBy ? formatDate(rfq.requiredBy) : undefined}
      />
      <DetailField label="Deliver to" value={rfq.deliveryDestination} />
    </dl>

    {rfq.specifications && (
      <div className="mt-5 rounded-xl bg-hover p-4">
        <p className="text-sm font-medium text-foreground">Specifications</p>
        <p className="mt-1 whitespace-pre-line wrap-break-word text-sm text-secondary-text">
          {rfq.specifications}
        </p>
      </div>
    )}

    <div className="mt-5">
      <p className="mb-2 text-sm font-medium text-foreground">
        Buyer documents
      </p>
      <AttachmentList
        files={rfq.buyerAttachments}
        emptyText="The buyer didn't attach any documents."
        onDownload={(file) =>
          file.file
            ? downloadFile(file.file)
            : downloadBuyerAttachment(rfq, file.name)
        }
      />
    </div>
  </RfqSectionCard>
);

export default RfqRequirementCard;
