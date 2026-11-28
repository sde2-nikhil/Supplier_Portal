import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import Badge from "@/components/ui/Badge";
import IconButton from "@/components/ui/IconButton";
import { ChevronRightIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import SectionCard from "@/features/dashboard/components/SectionCard";
import type { PurchaseOrderRow } from "@/features/dashboard/types";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { type FC } from "react";

const STATUS: Record<string, { label: string; tone: "neutral" | "attention" }> =
  {
    awaiting_acceptance: { label: "Awaiting acceptance", tone: "attention" },
    in_progress: { label: "In progress", tone: "neutral" },
    partially_received: { label: "Partially received", tone: "neutral" },
  };

const statusOf = (status: string) => {
  return (
    STATUS[status] ?? {
      label: status.replace(/_/g, " ") || "Unknown",
      tone: "neutral" as const,
    }
  );
};

const columns: readonly [
  ResponsiveColumn<PurchaseOrderRow>,
  ...ResponsiveColumn<PurchaseOrderRow>[],
] = [
  {
    key: "order",
    header: "Purchase order",
    render: (order) => (
      <div className="min-w-0">
        <span className="font-medium text-foreground">{order.id}</span>
        <p className="mt-0.5 wrap-break-word text-xs text-secondary-text">
          {order.product || "Product not specified"}
        </p>
      </div>
    ),
  },
  {
    key: "quantity",
    header: "Quantity",
    cellClassName: "tabular-nums",
    render: (order) => formatQuantity(order.quantity, order.unit),
  },
  {
    key: "value",
    header: "Order value",
    cellClassName: "tabular-nums",
    render: (order) => formatCurrency(order.value, order.currency),
  },
  {
    key: "delivery-date",
    header: "Delivery date",
    render: (order) => formatDate(order.deliveryDate),
  },
  {
    key: "status",
    header: "Status",
    render: (order) => {
      const { label, tone } = statusOf(order.status);
      return (
        <Badge tone={tone} dot>
          {label}
        </Badge>
      );
    },
  },
];

interface RecentOrdersProps {
  orders: PurchaseOrderRow[];
  onAction: (item: PurchaseOrderRow) => void;
}

const RecentOrders: FC<RecentOrdersProps> = ({ orders, onAction }) => {
  return (
    <SectionCard
      id="orders"
      title="Recent purchase orders"
      subtitle="Manage acknowledgements and delivery commitments."
      action={{ label: "View all orders", to: APP_ROUTES.purchaseOrders }}
    >
      {orders.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-secondary-text">
          No purchase orders yet. New orders from ARB will appear here.
        </p>
      ) : (
        <ResponsiveDataTable
          ariaLabel="Recent purchase orders"
          rows={orders.slice(0, 5)}
          columns={columns}
          getRowKey={(order) => order.id}
          onAction={onAction}
          showPagination={false}
          renderAction={(order) => (
            <IconButton
              icon={<ChevronRightIcon className="size-5" />}
              onClick={() => onAction(order)}
              aria-label={`Open ${order.id}`}
            />
          )}
        />
      )}
    </SectionCard>
  );
};

export default RecentOrders;
