import { STACK } from "@/components/modal/constants";
import ModalDetailGrid from "@/components/modal/ModalDetailGrid";
import ModalProductSummary from "@/components/modal/ModalProductSummary";
import ModalRecordHeader from "@/components/modal/ModalRecordHeader";
import { STATUS_BADGES } from "@/components/modal/PurchaseOrderModal/constants";
import { downloadSampleCopy } from "@/components/modal/PurchaseOrderModal/utils";
import Button from "@/components/ui/Button";
import { CubeIcon, DownloadIcon } from "@/components/ui/icons";
import type { PurchaseOrderRow } from "@/features/dashboard/types";
import { isValidIsoDate } from "@/utils/datePicker.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import type { FC } from "react";

interface PurchaseOrderDetailsProps {
  order: PurchaseOrderRow;
  onRequestChange: () => void;
}

const PurchaseOrderDetails: FC<PurchaseOrderDetailsProps> = ({
  order,
  onRequestChange,
}) => {
  const status = order.status?.trim().toLowerCase() ?? "";
  const statusBadge = STATUS_BADGES[status] ?? {
    label: status
      ? status
          .replace(/_/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase())
      : "Unknown",
    tone: "neutral" as const,
  };

  const deliveryDate = isValidIsoDate(order.deliveryDate)
    ? formatDate(order.deliveryDate)
    : "";

  const metrics = [
    { label: "Ordered", value: order.quantity },
    { label: "Dispatch allocated", value: order.dispatchAllocated ?? 0 },
    { label: "ARB received", value: order.received ?? 0 },
  ];

  return (
    <div className={STACK}>
      <ModalRecordHeader
        title={order.id}
        statusLabel={statusBadge.label}
        statusTone={statusBadge.tone}
      />

      <ModalDetailGrid
        items={[
          { label: "Buyer", value: order.buyer },
          { label: "Delivery destination", value: order.deliveryDestination },
          { label: "Delivery commitment", value: deliveryDate },
          { label: "Payment terms", value: order.paymentTerms },
        ]}
      />

      <ModalProductSummary
        icon={<CubeIcon className="size-8 shrink-0" />}
        title={order.product || "Product not specified"}
        details={`${formatQuantity(order.quantity, order.unit)}${
          order.revision !== undefined
            ? ` · Released PO revision ${order.revision}`
            : ""
        }`}
        value={formatCurrency(order.value, order.currency)}
      />

      <dl className="grid grid-cols-3 gap-2 sm:gap-3">
        {metrics.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-lg border border-border px-2 py-4 text-center sm:p-4"
          >
            <dd className="text-lg font-semibold tabular-nums sm:text-xl">
              {Number.isFinite(value) ? value : "—"}
            </dd>
            <dt className="mt-1 text-[10px] text-secondary-text sm:text-xs">
              {label}
            </dt>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => downloadSampleCopy(order)}>
          <DownloadIcon className="size-4" />
          Sample PO copy
        </Button>
        <Button variant="secondary" onClick={onRequestChange}>
          Request a change
        </Button>
      </div>
    </div>
  );
};

export default PurchaseOrderDetails;
