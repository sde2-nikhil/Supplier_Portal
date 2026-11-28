import ActionBanner from "@/components/common/ActionBanner";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import type { FilterOption } from "@/components/ui/FilterSelect";
import IconButton from "@/components/ui/IconButton";
import {
  AlertIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  ClockIcon,
  PlusIcon,
  ReceiptIcon,
} from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { APP_ROUTES } from "@/constants/routes";
import { invoicesService } from "@/features/invoice/invoices.service";
import type {
  InvoiceDocumentUpdateInput,
  InvoiceFilter,
  InvoiceStatus,
  InvoiceSubmissionInput,
  SupplierInvoice,
} from "@/features/invoice/types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useInvoiceModal } from "@/hooks/useInvoiceModal";
import { useReturnCaseModal } from "@/hooks/useReturnCaseModal";
import { PURCHASE_ORDERS_MOCK } from "@/mock/purchase-orders.mock";
import { cn } from "@/utils/cn";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";
import { useNavigate } from "react-router-dom";

const ERROR_MESSAGE =
  "We couldn't load invoices and returns. Check your connection and try again.";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "correction_required", label: "Correction required" },
  { value: "under_review", label: "Under review" },
  { value: "partially_paid", label: "Partially paid" },
  { value: "paid", label: "Paid" },
] as const satisfies readonly FilterOption<InvoiceFilter>[];

const STATUS_PRESENTATION: Record<
  InvoiceStatus,
  { label: string; tone: "warning" | "info" | "success" }
> = {
  correction_required: { label: "Correction required", tone: "warning" },
  under_review: { label: "Under review", tone: "info" },
  partially_paid: { label: "Partially paid", tone: "info" },
  paid: { label: "Paid", tone: "success" },
};

const getInvoiceName = (invoice: SupplierInvoice) =>
  invoice.supplierInvoiceNumber?.trim() || "Invoice number unavailable";

const columns: readonly [
  ResponsiveColumn<SupplierInvoice>,
  ...ResponsiveColumn<SupplierInvoice>[],
] = [
  {
    key: "supplier-invoice",
    header: "Supplier invoice",
    render: (invoice) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">{getInvoiceName(invoice)}</p>
        <p className="mt-1 text-xs text-secondary-text">
          {invoice.id?.trim() || "Invoice ID unavailable"}
        </p>
      </div>
    ),
  },
  {
    key: "purchase-order",
    header: "Purchase order",
    render: (invoice) => invoice.purchaseOrderId?.trim() || "—",
  },
  {
    key: "invoice-date",
    header: "Invoice date",
    render: (invoice) => formatDate(invoice.invoiceDate),
  },
  {
    key: "amount",
    header: "Invoice amount",
    cellClassName: "tabular-nums",
    render: (invoice) =>
      formatCurrency(invoice.amount, invoice.currency || "USD"),
  },
  {
    key: "status",
    header: "Status",
    render: (invoice) => {
      const status = STATUS_PRESENTATION[invoice.status] ?? {
        label: "Unknown status",
        tone: "neutral" as const,
      };

      return (
        <Badge tone={status.tone} dot>
          {status.label}
        </Badge>
      );
    },
  },
];

const Invoices: FC = () => {
  const { state, retry } = useAsyncData(
    invoicesService.getInvoicePage,
    ERROR_MESSAGE,
  );
  const { openInvoiceModal } = useInvoiceModal();
  const { openReturnCase } = useReturnCaseModal();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<InvoiceFilter>("all");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const invoices =
    state.status === "success" ? (state.data.invoices ?? []) : [];
  const returns = state.status === "success" ? (state.data.returns ?? []) : [];

  const correctionCount = invoices.filter(
    (invoice) => invoice.status === "correction_required",
  ).length;

  const firstCorrectionInvoice = invoices.find(
    (invoice) => invoice.status === "correction_required",
  );

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const searchableText = [
        invoice.supplierInvoiceNumber,
        invoice.id,
        invoice.purchaseOrderId,
      ]
        .map((value) => String(value ?? "").toLocaleLowerCase())
        .join(" ");

      const matchesSearch =
        !debouncedSearch || searchableText.includes(debouncedSearch);
      const matchesStatus = status === "all" || invoice.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [invoices, debouncedSearch, status]);

  const hasFilters = search.trim().length > 0 || status !== "all";

  const invoiceModalOptions = {
    invoices,
    purchaseOrders: PURCHASE_ORDERS_MOCK,
    onCreate: async (input: InvoiceSubmissionInput) => {
      await invoicesService.submitInvoice(input);
      retry();
    },
    onUpdate: async (invoiceId: string, input: InvoiceDocumentUpdateInput) => {
      await invoicesService.updateInvoiceDocument(invoiceId, input);
      retry();
    },
    onViewStatement: () => navigate(APP_ROUTES.accountStatement),
  };

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Invoices &amp; returns · Supplier Portal</title>

      <PageHeader
        eyebrow="Finance"
        title="Invoices & returns"
        description="Submit your documents and follow review, posting and payment status."

        actions={
          <Button
            onClick={() =>
              openInvoiceModal({
                ...invoiceModalOptions,
                mode: "create",
              })
            }
          >
            <PlusIcon className="size-4" />
            Submit invoice
          </Button>
        }
      />

      {state.status === "success" && correctionCount > 0 && (
        <ActionBanner
          tone="warning"
          icon={AlertIcon}
          title={`${correctionCount} invoice${correctionCount === 1 ? "" : "s"} ${
            correctionCount === 1 ? "needs" : "need"
          } your attention.`}
          description={
            correctionCount === 1
              ? "Finance has requested an updated document."
              : "Finance has requested updated documents."
          }
          action={{
            label: "Review",
            onClick: () => {
              if (!firstCorrectionInvoice) return;

              openInvoiceModal({
                ...invoiceModalOptions,
                mode: "details",
                invoice: firstCorrectionInvoice,
              });
            },
          }}
        />
      )}

      {state.status === "loading" && (
        <ResponsiveTableSkeleton
          columnCount={5}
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
          <Panel className="overflow-visible!">
            <SearchFilterToolbar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search supplier invoice or purchase order"
              searchLabel="Search invoices by supplier invoice number, invoice ID, or purchase order"
              filterValue={status}
              onFilterChange={setStatus}
              filterOptions={FILTER_OPTIONS}
              filterLabel="Filter invoices by payment status"
              resultCount={filteredInvoices.length}
            />

            {filteredInvoices.length === 0 ? (
              <EmptyState
                icon={ReceiptIcon}
                title={hasFilters ? "No invoices found" : "No invoices yet"}
                description={
                  hasFilters
                    ? "Try another search or status filter."
                    : "Submitted invoices will appear here."
                }
                action={
                  hasFilters
                    ? {
                        label: "Clear search and filter",
                        onClick: () => {
                          setSearch("");
                          setStatus("all");
                        },
                      }
                    : undefined
                }
              />
            ) : (
              <ResponsiveDataTable
                ariaLabel="Supplier invoices"
                rows={filteredInvoices}
                columns={columns}
                getRowKey={(invoice) => invoice.id}
                renderAction={(invoice) => (
                  <IconButton
                    icon={<ChevronRightIcon className="size-5" />}
                    onClick={() =>
                      openInvoiceModal({
                        ...invoiceModalOptions,
                        mode: "details",
                        invoice,
                      })
                    }
                    aria-label={`View invoice ${getInvoiceName(invoice)}`}
                  />
                )}
                onAction={(invoice) =>
                  openInvoiceModal({
                    ...invoiceModalOptions,
                    mode: "details",
                    invoice,
                  })
                }
              />
            )}
          </Panel>

          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-foreground">
                Returns &amp; credit adjustments
              </h2>
              <p className="mt-2 text-sm text-secondary-text">
                Review discrepancies and submit a credit note for ARB finance
                review.
              </p>

              {returns.length === 0 ? (
                <p className="mt-5 text-sm text-secondary-text">
                  No return cases are currently available.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {returns.map((returnCase) => (
                    <div
                      key={returnCase.id}
                      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-surface text-success-icon">
                          <ClockIcon className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">
                            {returnCase.id || "Return case"}
                          </p>
                          <p className="mt-1 text-xs text-secondary-text">
                            {[returnCase.itemSummary, returnCase.reason]
                              .filter(Boolean)
                              .join(" · ") || "Return details unavailable"}
                          </p>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => openReturnCase(returnCase, retry)}
                      >
                        View case
                      </Button>
                    </div>
                  ))}
                </div>
              )}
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
