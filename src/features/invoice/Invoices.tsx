import {
  AlertIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  PlusIcon,
  ReceiptIcon,
} from "@/assets/icons/icons";
import ActionBanner from "@/components/common/ActionBanner";
import DownloadButton from "@/components/common/DownloadButton";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import SummaryStrip from "@/components/record/SummaryStrip";
import type { SummaryItem } from "@/components/record/types";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import ButtonLink from "@/components/ui/ButtonLink";
import IconButton from "@/components/ui/IconButton";
import Panel from "@/components/ui/Panel";
import { APP_ROUTES } from "@/constants/routes";
import InvoiceStatusBadge from "@/features/invoice/components/InvoiceStatusBadge";
import { INVOICE_FILTER_OPTIONS } from "@/features/invoice/constants";
import { invoicesService } from "@/features/invoice/invoices.service";
import type { InvoiceFilter, InvoiceView } from "@/features/invoice/types";
import {
  exportInvoicesCsv,
  matchesInvoiceSearch,
} from "@/features/invoice/utils";
import { getPoPermissions } from "@/features/purchase-order/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { getInvoiceCreatePath, getInvoiceDetailsPath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const ERROR_MESSAGE =
  "We couldn't load invoices. Check your connection and try again.";

const isFilter = (value: string | null): value is InvoiceFilter =>
  INVOICE_FILTER_OPTIONS.some((option) => option.value === value);

const isOverdue = (view: InvoiceView) =>
  view.status === "payment_scheduled" &&
  getPoPermissions(view.po).paymentOverdue;

const columns: readonly [
  ResponsiveColumn<InvoiceView>,
  ...ResponsiveColumn<InvoiceView>[],
] = [
  {
    key: "invoice",
    header: "Invoice",
    render: (view) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">{view.invoice.number}</p>
        <p className="mt-1 truncate text-xs text-secondary-text">
          {view.po.product}
        </p>
      </div>
    ),
  },
  {
    key: "purchase-order",
    header: "Purchase order",
    render: (view) => view.po.id,
  },
  {
    key: "date",
    header: "Invoice date",
    render: (view) => formatDate(view.invoice.date),
  },
  {
    key: "amount",
    header: "Amount",
    cellClassName: "tabular-nums",
    render: (view) => formatCurrency(view.invoice.amount, view.po.currency),
  },
  {
    key: "payment",
    header: "Payment",
    render: (view) =>
      view.po.payment?.paidAt
        ? `Paid ${formatDate(view.po.payment.paidAt)}`
        : view.po.payment
          ? `Due ${formatDate(view.po.payment.dueDate)}`
          : "—",
  },
  {
    key: "status",
    header: "Status",
    render: (view) => (
      <InvoiceStatusBadge status={view.status} overdue={isOverdue(view)} />
    ),
  },
];

const Invoices: FC = () => {
  const { state, retry } = useAsyncData(
    invoicesService.getInvoicesPage,
    ERROR_MESSAGE,
  );
  const navigate = useNavigate();

  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const statusParam = params.get("status");
  const status: InvoiceFilter = isFilter(statusParam) ? statusParam : "all";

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
  const invoices = useMemo(
    () => (state.status === "success" ? state.data.invoices : []),
    [state],
  );
  const ready = state.status === "success" ? state.data.readyToInvoice : [];

  const filtered = useMemo(
    () =>
      invoices.filter(
        (view) =>
          matchesInvoiceSearch(view, query) &&
          (status === "all" || view.status === status),
      ),
    [invoices, query, status],
  );

  const summary = useMemo<SummaryItem<InvoiceFilter>[]>(() => {
    const count = (value: InvoiceFilter) =>
      invoices.filter((view) => view.status === value).length;
    return [
      {
        id: "correction",
        label: "Correction required",
        value: count("correction_required"),
        filter: "correction_required",
        highlight: true,
      },
      {
        id: "review",
        label: "Under review",
        value: count("under_review"),
        filter: "under_review",
      },
      {
        id: "scheduled",
        label: "Payment scheduled",
        value: count("payment_scheduled"),
        filter: "payment_scheduled",
      },
      { id: "paid", label: "Paid", value: count("paid"), filter: "paid" },
    ];
  }, [invoices]);

  const firstCorrection = invoices.find(
    (view) => view.status === "correction_required",
  );
  const overdueCount = invoices.filter(isOverdue).length;
  const hasFilters = Boolean(search || status !== "all");

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Invoices · Supplier Portal</title>

      <PageHeader
        eyebrow="Finance"
        title="Invoices"
        description="Bill received goods, fix returned invoices and follow payment."
        actions={
          <div className="flex flex-wrap gap-2">
            {filtered.length > 0 && (
              <DownloadButton
                label="Export CSV"
                variant="secondary"
                onDownload={() => exportInvoicesCsv(filtered)}
              />
            )}
            <ButtonLink to={getInvoiceCreatePath()} viewTransition>
              <PlusIcon className="size-4" />
              Submit invoice
            </ButtonLink>
          </div>
        }
      />

      {state.status === "loading" && (
        <ResponsiveTableSkeleton
          columnCount={6}
          rowCount={4}
          actionType="icon"
          ariaLabel="Loading invoices"
        />
      )}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          {firstCorrection ? (
            <ActionBanner
              tone="warning"
              icon={AlertIcon}
              title={`${firstCorrection.invoice.number} was returned by finance.`}
              description={
                firstCorrection.invoice.rejectionReason ??
                "Re-issue it with a new invoice number."
              }
              action={{
                label: "Review",
                to: getInvoiceDetailsPath(firstCorrection.id),
              }}
            />
          ) : ready.length > 0 ? (
            <ActionBanner
              tone="dark"
              icon={ReceiptIcon}
              title={`${ready.length} order${ready.length === 1 ? " is" : "s are"} ready to invoice.`}
              description={`${ready[0].po.id}: invoice by ${formatIstDateTime(ready[0].permissions.invoiceDeadline)}.`}
              action={{
                label: "Submit invoice",
                to: getInvoiceCreatePath(
                  ready.length === 1 ? ready[0].po.id : undefined,
                ),
              }}
            />
          ) : null}

          <SummaryStrip
            items={summary}
            activeFilter={status}
            resetValue="all"
            onSelect={(value) => setParam("status", value, "all")}
          />

          {overdueCount > 0 && (
            <p className="animate-fade-up text-sm text-danger">
              {overdueCount} payment{overdueCount === 1 ? " is" : "s are"} past
              the due date — open the invoice to send a reminder.
            </p>
          )}

          <Panel className="overflow-visible!">
            <SearchFilterToolbar
              search={search}
              onSearchChange={(value) => setParam("q", value, "")}
              searchPlaceholder="Search invoice, PO, product or GRN"
              searchLabel="Search invoices by invoice number, purchase order, product or GRN"
              filterValue={status}
              onFilterChange={(value) => setParam("status", value, "all")}
              filterOptions={INVOICE_FILTER_OPTIONS}
              filterLabel="Filter invoices by status"
              resultCount={filtered.length}
              resultLabel={(count) =>
                `${count} ${count === 1 ? "invoice" : "invoices"}`
              }
            />

            {invoices.length === 0 ? (
              <EmptyState
                icon={ReceiptIcon}
                title="No invoices yet"
                description="Once goods pass the buyer's quality check, the order appears here ready to invoice."
                action={
                  ready.length > 0
                    ? { label: "Submit invoice", to: getInvoiceCreatePath() }
                    : {
                        label: "Go to purchase orders",
                        to: APP_ROUTES.purchaseOrders,
                      }
                }
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={ReceiptIcon}
                title="No invoices match"
                description="Try another search or status."
                action={
                  hasFilters
                    ? {
                        label: "Clear search and filter",
                        onClick: () =>
                          setParams(new URLSearchParams(), { replace: true }),
                      }
                    : undefined
                }
              />
            ) : (
              <ResponsiveDataTable
                ariaLabel="Supplier invoices"
                rows={filtered}
                columns={columns}
                getRowKey={(view) => view.id}
                primaryLinkTo={(view) => getInvoiceDetailsPath(view.id)}
                linkViewTransition
                renderAction={(view) => (
                  <IconButton
                    icon={<ChevronRightIcon className="size-5" />}
                    onClick={() => navigate(getInvoiceDetailsPath(view.id))}
                    aria-label={`View invoice case ${view.id}`}
                  />
                )}
              />
            )}
          </Panel>

          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-foreground">
                Returns &amp; credit adjustments
              </h2>
              <p className="mt-2 text-sm text-secondary-text">
                Quality rejections, short shipments and credit notes are managed
                on their own page.
              </p>
              <ButtonLink
                to={APP_ROUTES.returns}
                variant="secondary"
                className="mt-5"
              >
                Go to returns
                <ArrowRightIcon className="size-4" />
              </ButtonLink>
            </Panel>

            <Panel className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-foreground">
                Understand your payment status
              </h2>
              <p className="mt-2 text-sm text-secondary-text">
                Invoice review, accounting posting and bank confirmation are
                separate steps.
              </p>
              <ButtonLink
                to={APP_ROUTES.accountStatement}
                variant="secondary"
                className="mt-5"
              >
                Open account statement
                <ArrowRightIcon className="size-4" />
              </ButtonLink>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
};

export default Invoices;
