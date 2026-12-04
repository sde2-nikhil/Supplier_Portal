import ActionBanner from "@/components/common/ActionBanner";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { STATUS_INVOICE_RETURN_PRESENTATION } from "@/components/modal/invoiceModal/constants";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import type { FilterOption } from "@/components/ui/FilterSelect";
import IconButton from "@/components/ui/IconButton";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  ClockIcon,
  CloseIcon,
  ReturnIcon,
} from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { APP_ROUTES } from "@/constants/routes";
import { invoicesService } from "@/features/invoice/invoices.service";
import type {
  InvoiceReturn,
  InvoiceReturnStatus,
} from "@/features/invoice/types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useReturnCaseModal } from "@/hooks/useReturnCaseModal";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format.utils";
import {
  useMemo,
  useState,
  type ComponentType,
  type FC,
  type SVGProps,
} from "react";

type ReturnFilter = "all" | InvoiceReturnStatus;

const ERROR_MESSAGE =
  "We couldn't load return cases. Check your connection and try again.";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "awaiting_response", label: "Awaiting response" },
  { value: "under_review", label: "Under review" },
  { value: "resolved", label: "Resolved" },
] as const satisfies readonly FilterOption<ReturnFilter>[];

const SUMMARY_CARDS: readonly {
  status: InvoiceReturnStatus;
  label: string;
  hint: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  iconClassName: string;
}[] = [
  {
    status: "awaiting_response",
    label: "Awaiting your response",
    hint: "Submit a credit note or raise a query",
    icon: AlertIcon,
    iconClassName: "bg-danger-surface text-danger-foreground",
  },
  {
    status: "under_review",
    label: "Under ARB review",
    hint: "Credit note received by finance",
    icon: ClockIcon,
    iconClassName: "bg-info-surface text-info-foreground",
  },
  {
    status: "resolved",
    label: "Resolved",
    hint: "Adjustment posted to your statement",
    icon: CheckCircleIcon,
    iconClassName: "bg-success-surface text-success-foreground",
  },
];

const columns: readonly [
  ResponsiveColumn<InvoiceReturn>,
  ...ResponsiveColumn<InvoiceReturn>[],
] = [
  {
    key: "return-case",
    header: "Return case",
    render: (item) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">
          {item.id?.trim() || "Return case"}
        </p>
        <p className="mt-1 text-xs text-secondary-text">
          {item.itemSummary?.trim() || "Item details unavailable"}
        </p>
      </div>
    ),
  },
  {
    key: "reason",
    header: "Reason",
    render: (item) => item.reason?.trim() || "—",
  },
  {
    key: "purchase-order",
    header: "Purchase order",
    render: (item) => item.purchaseOrderId?.trim() || "—",
  },
  {
    key: "quantity",
    header: "Rejected qty",
    cellClassName: "tabular-nums",
    render: (item) =>
      Number.isFinite(item.rejectedQuantity)
        ? `${item.rejectedQuantity} ${item.unit ?? ""}`.trim()
        : "—",
  },
  {
    key: "raised",
    header: "Raised on",
    render: (item) => formatDate(item.raisedDate ?? null),
  },
  {
    key: "credit-note",
    header: "Credit note",
    render: (item) => item.creditNoteNumber?.trim() || "—",
  },
  {
    key: "status",
    header: "Status",
    render: (item) => {
      const status = STATUS_INVOICE_RETURN_PRESENTATION[item.status] ?? {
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

const Returns: FC = () => {
  const { state, retry } = useAsyncData(
    invoicesService.getReturns,
    ERROR_MESSAGE,
  );
  const { openReturnCase } = useReturnCaseModal();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ReturnFilter>("all");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const returns = useMemo(
    () => (state.status === "success" ? (state.data ?? []) : []),
    [state],
  );

  const counts = useMemo(() => {
    const result: Record<InvoiceReturnStatus, number> = {
      awaiting_response: 0,
      under_review: 0,
      resolved: 0,
    };
    for (const item of returns) {
      if (item.status in result) result[item.status] += 1;
    }
    return result;
  }, [returns]);

  const firstAwaiting = returns.find(
    (item) => item.status === "awaiting_response",
  );

  const filteredReturns = useMemo(() => {
    return returns.filter((item) => {
      const searchableText = [
        item.id,
        item.itemSummary,
        item.reason,
        item.purchaseOrderId,
        item.creditNoteNumber,
      ]
        .map((value) => String(value ?? "").toLocaleLowerCase())
        .join(" ");

      const matchesSearch =
        !debouncedSearch ||
        searchableText.includes(debouncedSearch.toLocaleLowerCase());
      const matchesStatus = status === "all" || item.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [returns, debouncedSearch, status]);

  const hasFilters = search.trim().length > 0 || status !== "all";

  const openCase = (item: InvoiceReturn) => openReturnCase(item, retry);

  return (
    <div className={cn("mx-auto space-y-4", PAGE_MAX_WIDTH)}>
      <title>Returns · Supplier Portal</title>

      <PageHeader
        eyebrow="Finance"
        title="Returns"
        description="Review quality rejections and delivery discrepancies, and submit credit notes for ARB finance review."
      />

      {state.status === "success" && counts.awaiting_response > 0 && (
        <ActionBanner
          tone="warning"
          icon={AlertIcon}
          title={`${counts.awaiting_response} return case${
            counts.awaiting_response === 1 ? "" : "s"
          } ${counts.awaiting_response === 1 ? "needs" : "need"} your response.`}
          description="Submit a credit note or raise a query with ARB."
          action={{
            label: "Respond",
            onClick: () => {
              if (firstAwaiting) openCase(firstAwaiting);
            },
          }}
        />
      )}

      {state.status === "loading" && (
        <ResponsiveTableSkeleton
          columnCount={7}
          rowCount={5}
          actionType="icon"
          ariaLabel="Loading return cases"
        />
      )}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {SUMMARY_CARDS.map((card) => {
              const Icon = card.icon;
              const active = status === card.status;

              return (
                <button
                  key={card.status}
                  type="button"
                  aria-label={
                    active
                      ? `Clear ${card.label} filter`
                      : `Filter by ${card.label}`
                  }
                  aria-pressed={active}
                  onClick={() => setStatus(active ? "all" : card.status)}
                  className={cn(
                    "relative grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 rounded-xl border border-border p-2.5 text-left transition-colors hover:border-transparent sm:gap-x-3 sm:gap-y-0.5 sm:p-3 md:px-4",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                    active
                      ? "inverted pr-7 sm:pr-9"
                      : "bg-surface text-foreground hover-invert",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full sm:row-span-2 sm:size-9",
                      active
                        ? "bg-background/10 text-foreground"
                        : card.iconClassName,
                    )}
                  >
                    <Icon className="size-3.5 sm:size-4" />
                  </span>
                  <span className="text-lg font-semibold leading-none tabular-nums text-foreground sm:text-xl">
                    {counts[card.status]}
                  </span>
                  <span className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
                    <span className="block text-[11px] font-medium leading-tight text-foreground sm:truncate sm:text-sm">
                      {card.label}
                    </span>
                    <span className="hidden truncate text-xs text-secondary-text lg:block">
                      {card.hint}
                    </span>
                  </span>
                  {active && (
                    <CloseIcon className="absolute top-2.5 right-2.5 size-3.5 shrink-0 sm:top-1/2 sm:right-3 sm:size-4 sm:-translate-y-1/2" />
                  )}
                </button>
              );
            })}
          </div>

          <Panel className="overflow-visible!">
            <SearchFilterToolbar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search return case, item, PO or credit note"
              searchLabel="Search return cases by case ID, item, purchase order, or credit note number"
              filterValue={status}
              onFilterChange={setStatus}
              filterOptions={FILTER_OPTIONS}
              filterLabel="Filter return cases by status"
              resultCount={filteredReturns.length}
            />

            {filteredReturns.length === 0 ? (
              <EmptyState
                icon={ReturnIcon}
                title={hasFilters ? "No return cases found" : "No return cases"}
                description={
                  hasFilters
                    ? "Try another search or status filter."
                    : "Return and credit adjustment cases raised by ARB will appear here."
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
                ariaLabel="Return cases"
                rows={filteredReturns}
                columns={columns}
                getRowKey={(item) => item.id}
                initialPageSize={5}
                pageSizeOptions={[5, 10, 20, 50]}
                renderAction={(item) => (
                  <IconButton
                    icon={<ChevronRightIcon className="size-5" />}
                    onClick={() => openCase(item)}
                    aria-label={`View return case ${item.id}`}
                  />
                )}
                onAction={openCase}
              />
            )}
          </Panel>

          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-foreground">
                How returns work
              </h2>
              <ol className="mt-4 space-y-3 text-sm text-secondary-text">
                <li className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-foreground">
                    1
                  </span>
                  ARB records a rejection or discrepancy against your purchase
                  order.
                </li>
                <li className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-foreground">
                    2
                  </span>
                  You submit a credit note, or raise a query if you disagree.
                </li>
                <li className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-foreground">
                    3
                  </span>
                  Finance reviews and posts the adjustment to your statement.
                </li>
              </ol>
            </Panel>

            <Panel className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-foreground">
                Track credit adjustments
              </h2>
              <p className="mt-2 text-sm text-secondary-text">
                Approved credit notes are offset against your open invoices in
                the account statement.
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

export default Returns;
