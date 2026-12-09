import {
  AlertIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  PlusIcon,
  ReturnIcon,
} from "@/assets/icons/icons";
import ActionBanner from "@/components/common/ActionBanner";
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
import ReturnStatusBadge from "@/features/returns/components/ReturnStatusBadge";
import {
  RETURN_FILTER_OPTIONS,
  RETURN_LIST_ERROR,
} from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type { ReturnCase, ReturnFilter } from "@/features/returns/types";
import {
  getClaimValue,
  getReturnPermissions,
  isReturnFilter,
  matchesReturnFilter,
  matchesReturnSearch,
  reasonLabel,
} from "@/features/returns/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { getReturnCreatePath, getReturnDetailsPath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const columns: readonly [
  ResponsiveColumn<ReturnCase>,
  ...ResponsiveColumn<ReturnCase>[],
] = [
  {
    key: "return-case",
    header: "Return case",
    render: (record) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">{record.id}</p>
        <p className="mt-1 truncate text-xs text-secondary-text">
          {record.product}
        </p>
      </div>
    ),
  },
  {
    key: "reason",
    header: "Reason",
    render: (record) => reasonLabel(record.reason),
  },
  {
    key: "purchase-order",
    header: "Purchase order",
    render: (record) => record.purchaseOrderId,
  },
  {
    key: "quantity",
    header: "Quantity",
    cellClassName: "tabular-nums",
    render: (record) => formatQuantity(record.quantity, record.unit),
  },
  {
    key: "value",
    header: "Claim value",
    cellClassName: "tabular-nums",
    render: (record) => formatCurrency(getClaimValue(record), record.currency),
  },
  {
    key: "due",
    header: "Respond by",
    render: (record) => {
      const p = getReturnPermissions(record);
      if (record.status !== "awaiting_response")
        return <span className="text-secondary-text">—</span>;
      return (
        <span className={cn(p.responseOverdue && "font-medium text-danger")}>
          {formatDate(record.respondBy)}
        </span>
      );
    },
  },
  {
    key: "status",
    header: "Status",
    render: (record) => (
      <ReturnStatusBadge
        status={record.status}
        overdue={getReturnPermissions(record).responseOverdue}
      />
    ),
  },
];

const Returns: FC = () => {
  const navigate = useNavigate();
  const { state, retry } = useAsyncData(
    returnsService.getReturns,
    RETURN_LIST_ERROR,
  );

  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const statusParam = params.get("status");
  const status: ReturnFilter = isReturnFilter(statusParam)
    ? statusParam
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
  const today = getTodayIsoDate();

  const records = useMemo(
    () => (state.status === "success" ? state.data : []),
    [state],
  );

  const filtered = useMemo(
    () =>
      records.filter(
        (record) =>
          matchesReturnSearch(record, query) &&
          matchesReturnFilter(record, status, today),
      ),
    [records, query, status, today],
  );

  const { summary, actionable, overdue } = useMemo(() => {
    const count = (filter: ReturnFilter) =>
      records.filter((record) => matchesReturnFilter(record, filter, today))
        .length;
    const needing = records.filter(
      (record) => getReturnPermissions(record, today).needsAction,
    );
    const items: SummaryItem<ReturnFilter>[] = [
      {
        id: "action",
        label: "Needs your action",
        value: needing.length,
        filter: "action_needed",
        highlight: true,
      },
      {
        id: "buyer",
        label: "With the buyer",
        value: count("with_buyer"),
        filter: "with_buyer",
      },
      {
        id: "resolved",
        label: "Resolved",
        value: count("resolved"),
        filter: "resolved",
      },
      {
        id: "closed",
        label: "Closed",
        value: count("withdrawn"),
        filter: "withdrawn",
      },
    ];
    return {
      summary: items,
      actionable: needing,
      overdue: needing.filter(
        (record) => getReturnPermissions(record, today).responseOverdue,
      ),
    };
  }, [records, today]);

  const first = overdue[0] ?? actionable[0];
  const hasFilters = Boolean(search || status !== "all");

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Returns · Supplier Portal</title>

      <PageHeader
        eyebrow="Finance"
        title="Returns"
        description="Settle quality rejections and delivery discrepancies with a credit note, a replacement, or a dispute."
        actions={
          <ButtonLink to={getReturnCreatePath()} viewTransition>
            <PlusIcon className="size-4" />
            Raise return case
          </ButtonLink>
        }
      />

      {state.status === "success" && first && (
        <ActionBanner
          tone="warning"
          icon={AlertIcon}
          title={
            overdue.length > 0
              ? `${overdue.length} return case${overdue.length === 1 ? " is" : "s are"} past the response deadline.`
              : `${actionable.length} return case${actionable.length === 1 ? " needs" : "s need"} your action.`
          }
          description={
            overdue.length > 0
              ? "The buyer can debit the full claim. Respond now to settle on your terms."
              : "Respond, fix a returned credit note, ship a replacement or send corrective action."
          }
          action={{
            label: overdue.length > 0 ? "Respond now" : "Open first case",
            onClick: () =>
              navigate(getReturnDetailsPath(first.id), {
                viewTransition: true,
              }),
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
          <SummaryStrip
            items={summary}
            activeFilter={status}
            resetValue="all"
            onSelect={(value) => setParam("status", value, "all")}
          />

          <Panel className="overflow-visible!">
            <SearchFilterToolbar
              search={search}
              onSearchChange={(value) => setParam("q", value, "")}
              searchPlaceholder="Search case, item, PO, GRN or credit note"
              searchLabel="Search return cases by case ID, item, purchase order, GRN, credit note or tracking number"
              filterValue={status}
              onFilterChange={(value) => setParam("status", value, "all")}
              filterOptions={RETURN_FILTER_OPTIONS}
              filterLabel="Filter return cases by status"
              resultCount={filtered.length}
              resultLabel={(count) =>
                `${count} ${count === 1 ? "case" : "cases"}`
              }
            />

            {records.length === 0 ? (
              <EmptyState
                icon={ReturnIcon}
                title="No return cases"
                description="Return and credit adjustment cases raised by ARB will appear here."
                action={{
                  label: "Raise return case",
                  to: getReturnCreatePath(),
                }}
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={ReturnIcon}
                title="No return cases match"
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
                ariaLabel="Return cases"
                rows={filtered}
                columns={columns}
                getRowKey={(record) => record.id}
                primaryLinkTo={(record) => getReturnDetailsPath(record.id)}
                linkViewTransition
                initialPageSize={10}
                pageSizeOptions={[5, 10, 20, 50]}
                renderAction={(record) => (
                  <IconButton
                    icon={<ChevronRightIcon className="size-5" />}
                    onClick={() =>
                      navigate(getReturnDetailsPath(record.id), {
                        viewTransition: true,
                      })
                    }
                    aria-label={`Open return case ${record.id}`}
                  />
                )}
              />
            )}
          </Panel>

          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-foreground">
                How returns work
              </h2>
              <ol className="mt-4 space-y-3 text-sm text-secondary-text">
                {[
                  "ARB records a rejection or discrepancy against your purchase order.",
                  "You respond: credit note, replacement, or dispute with evidence.",
                  "Finance posts the adjustment, or stores receive the replacement.",
                  "For quality issues, send root cause & corrective action to close the loop.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-foreground">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Panel>

            <Panel className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-foreground">
                Track credit adjustments
              </h2>
              <p className="mt-2 text-sm text-secondary-text">
                Approved credit notes and debit notes are offset against your
                open invoices in the account statement.
              </p>
              <ButtonLink
                to={APP_ROUTES.accountStatement}
                variant="secondary"
                className="mt-5"
                viewTransition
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
