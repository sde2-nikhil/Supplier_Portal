import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import type { StatusTab } from "@/components/common/StatusTabs";
import StatusTabs from "@/components/common/StatusTabs";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import type { FilterOption } from "@/components/ui/FilterSelect";
import { BagIcon, ChevronRightIcon, DownloadIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import type { PurchaseOrderRow } from "@/features/dashboard/types";
import PurchaseOrdersSkeleton from "@/features/purchase-order/components/PurchaseOrdersSkeleton";
import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";
import { usePurchaseOrderModal } from "@/hooks/usePurchaseOrderModal";
import IconButton from "@/components/ui/IconButton";

type OrderFilter = "all" | "awaiting_acceptance" | "in_progress" | "completed";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "awaiting_acceptance", label: "Awaiting acceptance" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
] as const satisfies readonly FilterOption<OrderFilter>[];

const STATUS: Record<string, { label: string; tone: "neutral" | "attention" }> =
  {
    awaiting_acceptance: { label: "Awaiting acceptance", tone: "attention" },
    in_progress: { label: "In progress", tone: "neutral" },
    partially_received: { label: "Partially received", tone: "neutral" },
    completed: { label: "Completed", tone: "neutral" },
  };

const getStatus = (status: string) => {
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
    key: "purchase-order",
    header: "Purchase order",
    render: (order) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">{order.id}</p>
        <p className="mt-1 wrap-break-word text-xs text-secondary-text">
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
      const { label, tone } = getStatus(order.status);
      return (
        <Badge tone={tone} dot>
          {label}
        </Badge>
      );
    },
  },
];

const exportOrders = (orders: PurchaseOrderRow[]) => {
  const headers = [
    "Purchase order",
    "Product",
    "Quantity",
    "Order value",
    "Currency",
    "Delivery date",
    "Status",
  ];

  const escapeCell = (value: string | number) => {
    const text = String(value);
    const safeText = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safeText.replaceAll('"', '""')}"`;
  };

  const rows = orders.map((order) => [
    order.id,
    order.product,
    formatQuantity(order.quantity, order.unit),
    order.value,
    order.currency,
    formatDate(order.deliveryDate),
    getStatus(order.status).label,
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCell).join(","))
    .join("\r\n");

  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = `purchase-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

const ERROR_MESSAGE =
  "We couldn't load purchase orders. Check your connection and try again.";

const PurchaseOrder: FC = () => {
  const { state, retry } = useAsyncData(
    purchaseOrdersService.getPurchaseOrders,
    ERROR_MESSAGE,
  );
  const { openPurchaseOrder } = usePurchaseOrderModal();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderFilter>("all");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const orders = state.status === "success" ? state.data : [];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        !debouncedSearch ||
        order.id.toLocaleLowerCase().includes(debouncedSearch) ||
        (order.product ?? "").toLocaleLowerCase().includes(debouncedSearch);

      const matchesStatus =
        status === "all" ||
        (status === "in_progress"
          ? order.status === "in_progress" ||
            order.status === "partially_received"
          : order.status === status);

      return matchesSearch && matchesStatus;
    });
  }, [orders, debouncedSearch, status]);

  const counts = {
    all: orders.length,
    awaiting_acceptance: orders.filter(
      (order) => order.status === "awaiting_acceptance",
    ).length,
    in_progress: orders.filter(
      (order) =>
        order.status === "in_progress" || order.status === "partially_received",
    ).length,
    completed: orders.filter((order) => order.status === "completed").length,
  };

  const tabs: readonly StatusTab<OrderFilter>[] = [
    { value: "all", label: "All orders", count: counts.all },
    {
      value: "awaiting_acceptance",
      label: "To acknowledge",
      count: counts.awaiting_acceptance,
    },
    {
      value: "in_progress",
      label: "In progress",
      count: counts.in_progress,
    },
    { value: "completed", label: "Completed", count: counts.completed },
  ];

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Purchase orders · Supplier Portal</title>

      <PageHeader
        eyebrow="Order management"
        title="Purchase orders"
        description="Review released orders, confirm acceptance and manage delivery commitments."
        actions={
          <Button
            variant="secondary"
            disabled={filteredOrders.length === 0}
            onClick={() => exportOrders(filteredOrders)}
          >
            <DownloadIcon className="size-4" />
            Export
          </Button>
        }
      />

      {state.status === "loading" && <PurchaseOrdersSkeleton />}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          <StatusTabs
            label="Purchase order status"
            tabs={tabs}
            value={status}
            onChange={setStatus}
          />

          <Panel className="overflow-visible!">
            <SearchFilterToolbar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search purchase orders"
              searchLabel="Search purchase orders by number or product"
              filterValue={status}
              onFilterChange={setStatus}
              filterOptions={FILTER_OPTIONS}
              filterLabel="Filter purchase orders by status"
              resultCount={filteredOrders.length}
            />
            {filteredOrders.length === 0 ? (
              <EmptyState
                icon={BagIcon}
                title="No purchase orders found"
                description="Try another search or clear the status filter."
                action={{
                  label: "Clear search and filter",
                  onClick: () => {
                    setSearch("");
                    setStatus("all");
                  },
                }}
              />
            ) : (
              <ResponsiveDataTable
                ariaLabel="Purchase orders"
                rows={filteredOrders}
                columns={columns}
                getRowKey={(order) => order.id}
                renderAction={(order) => (
                  <IconButton
                    icon={<ChevronRightIcon className="size-5" />}
                    onClick={() => openPurchaseOrder(order)}
                    aria-label={`Open ${order.id}`}
                  />
                )}
                onAction={openPurchaseOrder}
              />
            )}
          </Panel>
        </>
      )}
    </div>
  );
};

export default PurchaseOrder;
