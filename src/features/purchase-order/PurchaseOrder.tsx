import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import {
  ArrowRightIcon,
  BagIcon,
  ClockIcon,
  PlusIcon,
} from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { useMemo, type FC } from "react";
import { useNow } from "@/hooks/useNow";
import { useSearchParams } from "react-router-dom";
import {
  downloadPoCopy,
  exportPurchaseOrdersCsv,
  getPoPermissions,
  getPoPrimaryAction,
  getPoTotals,
  isPoFilter,
  matchesPoFilter,
  sortPoRows,
} from "@/features/purchase-order/utils";
import {
  getAvailableCurrencyOptions,
  isCurrencyCode,
} from "@/utils/currency.utils";
import type { CurrencyFilter } from "@/types/currency.utils.types";
import type { PoFilter, PoRow } from "@/features/purchase-order/types";
import type { SummaryItem } from "@/components/record/types";
import CurrencyTag from "@/components/common/CurrencyTag";
import DeadlineChip from "@/components/common/DeadlineChip";
import PoStatusBadge from "@/features/purchase-order/components/PoStatusBadge";
import DownloadButton from "@/components/common/DownloadButton";
import ButtonLink from "@/components/ui/ButtonLink";
import { APP_ROUTES } from "@/constants/routes";
import SummaryStrip from "@/components/record/SummaryStrip";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import { PO_FILTER_OPTIONS } from "@/features/purchase-order/constants";
import CurrencyFilterSelect from "@/components/common/CurrencyFilterSelect";
import {
  getPurchaseOrderActionPath,
  getPurchaseOrderDetailsPath,
} from "@/utils/routes";
import PageNotice from "@/components/common/PageNotice";

const ERROR_MESSAGE =
  "We couldn't load purchase orders. Check your connection and try again.";

const PurchaseOrder: FC = () => {
  const { state, retry } = useAsyncData(
    purchaseOrdersService.getPurchaseOrders,
    ERROR_MESSAGE,
  );
  const now = useNow(60_000);

  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const statusParam = params.get("status");
  const currencyParam = params.get("currency");
  const status: PoFilter = isPoFilter(statusParam) ? statusParam : "all";
  const currency: CurrencyFilter = isCurrencyCode(currencyParam)
    ? currencyParam
    : "all";

  const setParam = (key: string, value: string, fallback: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (!value || value === fallback) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );

  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });
  const query = debouncedSearch.trim().toLocaleLowerCase();

  const rows = useMemo<PoRow[]>(() => {
    const data = state.status === "success" ? state.data : [];
    return data
      .map((po) => ({ po, permissions: getPoPermissions(po, now) }))
      .sort(sortPoRows);
  }, [state, now]);

  const currencyOptions = useMemo(
    () => getAvailableCurrencyOptions(rows.map((row) => row.po.currency)),
    [rows],
  );

  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        const { po } = row;
        const matchesSearch =
          !query ||
          [po.id, po.product, po.buyer, po.rfqId ?? ""].some((text) =>
            text.toLocaleLowerCase().includes(query),
          );
        const matchesCurrency = currency === "all" || po.currency === currency;
        return matchesSearch && matchesCurrency && matchesPoFilter(row, status);
      }),
    [rows, query, status, currency],
  );

  const summary = useMemo<SummaryItem<PoFilter>[]>(() => {
    const count = (predicate: (row: PoRow) => boolean) =>
      rows.filter(predicate).length;
    return [
      {
        id: "acknowledge",
        label: "To acknowledge",
        value: count((row) => matchesPoFilter(row, "to_acknowledge")),
        filter: "to_acknowledge",
        highlight: true,
      },
      {
        id: "overdue",
        label: "Overdue deliveries",
        value: count((row) => row.permissions.deliveryOverdue),
        highlight: true,
      },
      {
        id: "invoice",
        label: "Invoice & payment",
        value: count((row) => matchesPoFilter(row, "settlement")),
        filter: "settlement",
      },
      {
        id: "closed",
        label: "Closed",
        value: count((row) => matchesPoFilter(row, "closed")),
        filter: "closed",
      },
    ];
  }, [rows]);

  const columns: readonly [
    ResponsiveColumn<PoRow>,
    ...ResponsiveColumn<PoRow>[],
  ] = [
    {
      key: "purchase-order",
      header: "Purchase order",
      render: ({ po }) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">
            {po.id}
            {po.revision > 1 && (
              <span className="ml-1 text-xs text-secondary-text">
                Rev {po.revision}
              </span>
            )}
          </p>
          <p className="mt-1 wrap-break-word text-xs text-secondary-text">
            {po.product}
          </p>
        </div>
      ),
    },
    {
      key: "quantity",
      header: "Quantity",
      cellClassName: "tabular-nums",
      render: ({ po, permissions }) => (
        <div>
          <p>{formatQuantity(po.quantity, po.unit)}</p>
          {po.acceptance && (
            <p className="mt-1 text-xs text-secondary-text">
              {permissions.quantities.goodReceived} received
            </p>
          )}
        </div>
      ),
    },
    {
      key: "value",
      header: "Total",
      cellClassName: "tabular-nums",
      render: ({ po }) => (
        <div className="space-y-1">
          <p>{formatCurrency(getPoTotals(po).total, po.currency)}</p>
          <CurrencyTag currency={po.currency} />
        </div>
      ),
    },
    {
      key: "delivery-date",
      header: "Delivery / deadline",
      render: ({ po, permissions }) => (
        <div className="space-y-1">
          <p>{formatDate(po.deliveryDate)}</p>
          {po.status === "awaiting_acceptance" && (
            <DeadlineChip
              deadline={permissions.respondDeadline}
              now={now}
              compact
            />
          )}
          {permissions.deliveryOverdue && (
            <p className="text-xs font-medium text-danger">Overdue</p>
          )}
          {po.status === "invoice_pending" && (
            <DeadlineChip
              deadline={permissions.invoiceDeadline}
              now={now}
              compact
            />
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: ({ permissions }) => (
        <PoStatusBadge status={permissions.displayStatus} />
      ),
    },
  ];

  const clearFilters = () =>
    setParams(new URLSearchParams(), { replace: true });
  const hasFilters = Boolean(search || status !== "all" || currency !== "all");

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Purchase orders · Supplier Portal</title>

      <PageHeader
        eyebrow="Order management"
        title="Purchase orders"
        description="Review released orders, confirm acceptance and manage delivery commitments."
        actions={
          <div className="flex flex-wrap gap-2">
            <DownloadButton
              label="Export"
              disabled={filteredRows.length === 0}
              disabledReason="Nothing to export"
              onDownload={() =>
                exportPurchaseOrdersCsv(
                  filteredRows.map((row) => row.po),
                  now,
                )
              }
            />
            <ButtonLink to={APP_ROUTES.purchaseOrderCreate} viewTransition>
              <PlusIcon className="size-4" />
              Create PO (demo)
            </ButtonLink>
          </div>
        }
      />

      {state.status === "loading" && (
        <ResponsiveTableSkeleton columnCount={5} />
      )}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          <SummaryStrip
            items={summary}
            activeFilter={status}
            resetValue="all"
            onSelect={(value) => setParam("status", value, "all")}
          />

          {/* <StatusTabs
            label="Purchase order status"
            tabs={tabs}
            value={status}
            onChange={setStatus}
          /> */}

          <Panel className="overflow-visible!">
            <SearchFilterToolbar
              search={search}
              onSearchChange={(value) => setParam("q", value, "")}
              searchPlaceholder="Search PO, product, buyer or RFQ"
              searchLabel="Search purchase orders by number, product, buyer or RFQ"
              filterValue={status}
              onFilterChange={(value) => setParam("status", value, "all")}
              filterOptions={PO_FILTER_OPTIONS}
              filterLabel="Filter purchase orders by status"
              resultCount={filteredRows.length}
              resultLabel={(count) =>
                `${count} ${count === 1 ? "order" : "orders"}`
              }
              extraFilters={
                <CurrencyFilterSelect<CurrencyFilter>
                  value={currency}
                  onChange={(value) => setParam("currency", value, "all")}
                  options={currencyOptions}
                  containerClassName="w-full"
                />
              }
            />

            {rows.length === 0 ? (
              <EmptyState
                icon={BagIcon}
                title="No purchase orders yet"
                description="Orders released by the buyer will appear here."
                action={{
                  label: "Create a demo PO",
                  to: APP_ROUTES.purchaseOrderCreate,
                }}
              />
            ) : filteredRows.length === 0 ? (
              <EmptyState
                icon={BagIcon}
                title="No purchase orders match"
                description="Try another search, status or currency."
                action={
                  hasFilters
                    ? { label: "Clear filters", onClick: clearFilters }
                    : undefined
                }
              />
            ) : (
              <ResponsiveDataTable
                ariaLabel="Purchase orders"
                rows={filteredRows}
                columns={columns}
                getRowKey={({ po }) => po.id}
                primaryLinkTo={({ po }) => getPurchaseOrderDetailsPath(po.id)}
                linkViewTransition
                renderAction={(row) => {
                  const action = getPoPrimaryAction(row);
                  return (
                    <div className="flex items-center justify-end gap-2 md:ml-auto md:grid md:w-50 md:grid-cols-[40px_152px] md:items-center md:justify-end">
                      <DownloadButton
                        iconOnly
                        label={`Download ${row.po.id}`}
                        onDownload={() => downloadPoCopy(row.po)}
                      />
                      <ButtonLink
                        to={
                          action.action
                            ? getPurchaseOrderActionPath(
                                row.po.id,
                                action.action,
                              )
                            : getPurchaseOrderDetailsPath(row.po.id)
                        }
                        variant={action.variant}
                        viewTransition
                        aria-label={`${action.label} for ${row.po.id}`}
                        className="group whitespace-nowrap"
                      >
                        {action.label}
                        <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                      </ButtonLink>
                    </div>
                  );
                }}
              />
            )}
          </Panel>

          <PageNotice icon={ClockIcon}>
            Acceptance and invoice deadlines close at 6:00 PM IST. Shipping
            stays open for 7 days after the delivery date. After a deadline the
            action locks; downloads stay available.
          </PageNotice>
        </>
      )}
    </div>
  );
};

export default PurchaseOrder;
