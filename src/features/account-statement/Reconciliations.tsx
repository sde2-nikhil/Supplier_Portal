import {
  AlertIcon,
  ChevronRightIcon,
  PlusIcon,
  ReceiptIcon,
} from "@/assets/icons/icons";
import ActionBanner from "@/components/common/ActionBanner";
import BackButton from "@/components/common/BackButton";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import RecordPage from "@/components/record/RecordPage";
import SummaryStrip from "@/components/record/SummaryStrip";
import type { SummaryItem } from "@/components/record/types";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import ButtonLink from "@/components/ui/ButtonLink";
import IconButton from "@/components/ui/IconButton";
import Panel from "@/components/ui/Panel";
import { APP_ROUTES } from "@/constants/routes";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import ReconStatusBadge from "@/features/account-statement/components/ReconStatusBadge";
import {
  RECON_FILTER_OPTIONS,
  RECON_LIST_ERROR,
} from "@/features/account-statement/constants";
import type {
  ReconFilter,
  Reconciliation,
} from "@/features/account-statement/types";
import {
  formatPeriod,
  formatSigned,
  getReconPermissions,
  isReconFilter,
  matchesReconFilter,
  matchesReconSearch,
  reconTitle,
} from "@/features/account-statement/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatDate } from "@/utils/format.utils";
import {
  getReconciliationCreatePath,
  getReconciliationDetailsPath,
} from "@/utils/routes";
import { sanitizeSearchQuery } from "@/utils/sanitize.utils";
import { useMemo, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const columns: readonly [
  ResponsiveColumn<Reconciliation>,
  ...ResponsiveColumn<Reconciliation>[],
] = [
  {
    key: "reconciliation",
    header: "Reconciliation",
    render: (record) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">{record.id}</p>
        <p className="mt-1 truncate text-xs text-secondary-text">
          {reconTitle(record)}
        </p>
      </div>
    ),
  },
  {
    key: "company",
    header: "ARB company",
    render: (record) => record.companyName,
  },
  {
    key: "period",
    header: "Period",
    render: (record) => formatPeriod(record.periodFrom, record.periodTo),
  },
  {
    key: "difference",
    header: "Difference",
    cellClassName: "tabular-nums",
    render: (record) =>
      formatSigned(getReconPermissions(record).difference, record.currency),
  },
  {
    key: "due",
    header: "Reply by",
    render: (record) => {
      const p = getReconPermissions(record);
      if (!p.needsAction || !record.respondBy)
        return <span className="text-secondary-text">—</span>;
      return (
        <span className={cn(p.deadlinePassed && "font-medium text-danger")}>
          {formatDate(record.respondBy)}
        </span>
      );
    },
  },
  {
    key: "status",
    header: "Status",
    render: (record) => (
      <ReconStatusBadge
        status={record.status}
        overdue={getReconPermissions(record).deadlinePassed}
      />
    ),
  },
];

const Reconciliations: FC = () => {
  const navigate = useNavigate();
  const { state, retry } = useAsyncData(
    accountStatementService.getStatement,
    RECON_LIST_ERROR,
  );

  const [params, setParams] = useSearchParams();
  const search = sanitizeSearchQuery(params.get("q"));
  const statusParam = params.get("status");
  const status: ReconFilter = isReconFilter(statusParam) ? statusParam : "all";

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
    () => (state.status === "success" ? state.data.reconciliations : []),
    [state],
  );

  const filtered = useMemo(
    () =>
      records.filter(
        (record) =>
          matchesReconSearch(record, query) &&
          matchesReconFilter(record, status, today),
      ),
    [records, query, status, today],
  );

  const { summary, actionable, overdue } = useMemo(() => {
    const count = (filter: ReconFilter) =>
      records.filter((record) => matchesReconFilter(record, filter, today))
        .length;
    const needing = records.filter(
      (record) => getReconPermissions(record, today).needsAction,
    );
    const items: SummaryItem<ReconFilter>[] = [
      {
        id: "action",
        label: "Needs your action",
        value: needing.length,
        filter: "action_needed",
        highlight: true,
      },
      {
        id: "arb",
        label: "With ARB finance",
        value: count("with_arb"),
        filter: "with_arb",
      },
      {
        id: "settled",
        label: "Resolved & confirmed",
        value: count("settled"),
        filter: "settled",
      },
      {
        id: "closed",
        label: "Closed",
        value: count("closed"),
        filter: "closed",
      },
    ];
    return {
      summary: items,
      actionable: needing,
      overdue: needing.filter(
        (record) => getReconPermissions(record, today).deadlinePassed,
      ),
    };
  }, [records, today]);

  const first = overdue[0] ?? actionable[0];
  const hasFilters = Boolean(search || status !== "all");

  return (
    <RecordPage>
      <title>Reconciliations · Supplier Portal</title>

      <BackButton
        fallback={APP_ROUTES.accountStatement}
        label="Back to account statement"
      />

      <PageHeader
        eyebrow="Finance"
        title="Balance reconciliations"
        description="Confirm your balance with ARB, or report a difference and follow it to an agreed adjustment."
        actions={
          <ButtonLink to={getReconciliationCreatePath()} viewTransition>
            <PlusIcon className="size-4" />
            Reconcile balance
          </ButtonLink>
        }
      />

      {state.status === "success" && first && (
        <ActionBanner
          tone="warning"
          icon={AlertIcon}
          title={
            overdue.length > 0
              ? `${overdue.length} reconciliation${overdue.length === 1 ? " is" : "s are"} past the reply deadline.`
              : `${actionable.length} reconciliation${actionable.length === 1 ? " needs" : "s need"} your reply.`
          }
          description={
            overdue.length > 0
              ? "ARB may close the case or post its proposal as accepted. Reply now."
              : "Answer ARB finance's question or review their proposed adjustment."
          }
          action={{
            label: "Open",
            onClick: () =>
              navigate(getReconciliationDetailsPath(first.id), {
                viewTransition: true,
              }),
          }}
        />
      )}

      {state.status === "loading" && (
        <ResponsiveTableSkeleton
          columnCount={6}
          rowCount={5}
          actionType="icon"
          ariaLabel="Loading reconciliations"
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
              searchPlaceholder="Search ID, company, invoice or payment"
              searchLabel="Search reconciliations by ID, company, or the documents on them"
              filterValue={status}
              onFilterChange={(value) => setParam("status", value, "all")}
              filterOptions={RECON_FILTER_OPTIONS}
              filterLabel="Filter reconciliations by status"
              resultCount={filtered.length}
              resultLabel={(count) =>
                `${count} reconciliation${count === 1 ? "" : "s"}`
              }
            />

            {records.length === 0 ? (
              <EmptyState
                icon={ReceiptIcon}
                title="No reconciliations yet"
                description="Confirm your balance with ARB at the end of each month, or report a difference when the books don't match."
                action={{
                  label: "Reconcile balance",
                  to: getReconciliationCreatePath(),
                }}
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={ReceiptIcon}
                title="No reconciliations match"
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
                ariaLabel="Reconciliations"
                rows={filtered}
                columns={columns}
                getRowKey={(record) => record.id}
                primaryLinkTo={(record) =>
                  getReconciliationDetailsPath(record.id)
                }
                linkViewTransition
                initialPageSize={10}
                pageSizeOptions={[5, 10, 20, 50]}
                renderAction={(record) => (
                  <IconButton
                    icon={<ChevronRightIcon className="size-5" />}
                    onClick={() =>
                      navigate(getReconciliationDetailsPath(record.id), {
                        viewTransition: true,
                      })
                    }
                    aria-label={`Open reconciliation ${record.id}`}
                  />
                )}
              />
            )}
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">
              How reconciliation works
            </h2>
            <ol className="mt-4 grid gap-3 text-sm text-secondary-text md:grid-cols-2">
              {[
                "Pick a period and enter the closing balance from your own books.",
                "If it matches ARB's, confirm it — done in one step.",
                "If not, list the lines that explain the difference and attach your ledger.",
                "ARB finance proposes an adjustment. Accept it to post, or decline to escalate.",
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
        </>
      )}
    </RecordPage>
  );
};

export default Reconciliations;
