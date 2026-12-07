import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import type { RfqFilter, RfqRow } from "@/features/rfq/types";
import { rfqService } from "@/features/rfq/rfq.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { useMemo, type FC } from "react";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { cn } from "@/utils/cn";
import PageHeader from "@/components/common/PageHeader";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import ErrorState from "@/components/common/ErrorState";
import Panel from "@/components/ui/Panel";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import {
  ArrowRightIcon,
  ClockIcon,
  DocumentIcon,
  PlusIcon,
} from "@/components/ui/icons";
import PageNotice from "@/components/common/PageNotice";
import EmptyState from "@/components/common/EmptyState";
import { useNow } from "@/hooks/useNow";
import { useSearchParams } from "react-router-dom";
import {
  downloadRfqBrief,
  exportRfqsCsv,
  getLatestRevision,
  getPrimaryAction,
  getRfqPermissions,
  isFilter,
  sortRows,
} from "@/features/rfq/utils";
import type { CurrencyFilter } from "@/types/currency.utils.types";
import {
  getAvailableCurrencyOptions,
  getCurrencySymbol,
  isCurrencyCode,
} from "@/utils/currency.utils";
import type { RfqSummaryItem } from "@/features/rfq/components/RfqSummaryStrip";
import { DURATION } from "@/utils/deadline.utils";
import DeadlineChip from "@/components/common/DeadlineChip";
import RfqStatusBadge from "@/features/rfq/components/RfqStatusBadge";
import DownloadButton from "@/components/common/DownloadButton";
import ButtonLink from "@/components/ui/ButtonLink";
import { APP_ROUTES } from "@/constants/routes";
import RfqSummaryStrip from "@/features/rfq/components/RfqSummaryStrip";
import CurrencyFilterSelect from "@/components/common/CurrencyFilterSelect";
import { RFQ_FILTER_OPTIONS } from "@/features/rfq/constants";
import { getRfqDetailsPath } from "@/utils/routes";

const ERROR_MESSAGE =
  "We couldn't load RFQs. Check your connection and try again.";

const Rfqs: FC = () => {
  const { state, retry } = useAsyncData(rfqService.getRfqs, ERROR_MESSAGE);
  const now = useNow(60_000);
  // const { openRfq } = useRfqModal();

  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const statusParam = params.get("status");
  const currencyParam = params.get("currency");
  const status: RfqFilter = isFilter(statusParam) ? statusParam : "all";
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

  const rows = useMemo<RfqRow[]>(() => {
    const data = state.status === "success" ? state.data : [];
    return data
      .map((rfq) => ({ rfq, permissions: getRfqPermissions(rfq, now) }))
      .sort(sortRows);
  }, [state, now]);

  const currencyOptions = useMemo(
    () => getAvailableCurrencyOptions(rows.map((row) => row.rfq.currency)),
    [rows],
  );

  const filteredRows = useMemo(
    () =>
      rows.filter(({ rfq, permissions }) => {
        const matchesSearch =
          !query ||
          [rfq.id, rfq.requirement, rfq.productName ?? "", rfq.buyer].some(
            (text) => text.toLocaleLowerCase().includes(query),
          );
        const matchesStatus =
          status === "all" || permissions.displayStatus === status;
        const matchesCurrency = currency === "all" || rfq.currency === currency;
        return matchesSearch && matchesStatus && matchesCurrency;
      }),
    [rows, query, status, currency],
  );

  const summary = useMemo<RfqSummaryItem[]>(() => {
    const count = (predicate: (row: RfqRow) => boolean) =>
      rows.filter(predicate).length;
    return [
      {
        id: "open",
        label: "Awaiting your quote",
        value: count((r) => r.permissions.displayStatus === "awaiting_quote"),
        filter: "awaiting_quote",
      },
      {
        id: "closing",
        label: "Closing within 24h",
        value: count(
          (r) =>
            r.permissions.canQuote &&
            (r.permissions.deadline?.getTime() ?? 0) - now <= DURATION.DAY,
        ),
        highlight: true,
      },
      {
        id: "counter",
        label: "Counter-offers",
        value: count((r) => r.permissions.displayStatus === "negotiation"),
        filter: "negotiation",
        highlight: true,
      },
      {
        id: "won",
        label: "Awarded",
        value: count((r) => r.permissions.displayStatus === "awarded"),
        filter: "awarded",
      },
    ];
  }, [rows, now]);

  const columns: readonly [
    ResponsiveColumn<RfqRow>,
    ...ResponsiveColumn<RfqRow>[],
  ] = [
    {
      key: "rfq",
      header: "RFQ / Requirement",
      render: ({ rfq }) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{rfq.id}</p>
          <p className="mt-1 wrap-break-word text-xs text-secondary-text">
            {rfq.requirement}
          </p>
        </div>
      ),
    },
    {
      key: "quantity",
      header: "Quantity",
      render: ({ rfq }) => formatQuantity(rfq.quantity, rfq.unit),
    },
    {
      key: "currency",
      header: "Currency",
      render: ({ rfq }) => (
        <span className="inline-flex items-center gap-1.5">
          <span className="flex size-6 items-center justify-center rounded-md bg-hover text-xs font-semibold">
            {getCurrencySymbol(rfq.currency)}
          </span>
          {rfq.currency}
        </span>
      ),
    },
    {
      key: "deadline",
      header: "Quote by",
      render: ({ rfq, permissions }) => (
        <div className="space-y-1">
          <p>{formatDate(rfq.quoteBy)}</p>
          {(permissions.canQuote || rfq.status === "submitted") && (
            <DeadlineChip deadline={permissions.deadline} now={now} compact />
          )}
        </div>
      ),
    },
    {
      key: "quote",
      header: "Your quote",
      render: ({ rfq }) => {
        const latest = getLatestRevision(rfq);
        return latest ? (
          <span className="tabular-nums">
            {formatCurrency(latest.totals.total, rfq.currency)}
            {latest.revision > 1 && (
              <span className="ml-1 text-xs text-secondary-text">
                R{latest.revision}
              </span>
            )}
          </span>
        ) : (
          "—"
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: ({ permissions }) => (
        <RfqStatusBadge status={permissions.displayStatus} />
      ),
    },
  ];

  const clearFilters = () =>
    setParams(new URLSearchParams(), { replace: true });
  const hasFilters = Boolean(search || status !== "all" || currency !== "all");

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>RFQs &amp; quotations · Supplier Portal</title>

      <PageHeader
        eyebrow="Sourcing"
        title="RFQs & quotations"
        description="Review enquiries and submit your best offer to the ARB buying team."
        actions={
          <div className="flex flex-wrap gap-2">
            <DownloadButton
              label="Export"
              disabled={filteredRows.length === 0}
              disabledReason="Nothing to export"
              onDownload={() =>
                exportRfqsCsv(
                  filteredRows.map((row) => row.rfq),
                  now,
                )
              }
            />
            <ButtonLink to={APP_ROUTES.rfqCreate} viewTransition>
              <PlusIcon className="size-4" />
              Create RFQ (demo)
            </ButtonLink>
          </div>
        }
      />

      {state.status === "loading" && (
        <ResponsiveTableSkeleton columnCount={6} />
      )}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          <RfqSummaryStrip
            items={summary}
            activeFilter={status}
            onSelect={(value) => setParam("status", value, "all")}
          />

          <Panel className="overflow-visible!">
            <SearchFilterToolbar
              search={search}
              onSearchChange={(value) => setParam("q", value, "")}
              searchPlaceholder="Search RFQ, requirement or buyer"
              searchLabel="Search RFQs by number, requirement or buyer"
              filterValue={status}
              onFilterChange={(value) => setParam("status", value, "all")}
              filterOptions={RFQ_FILTER_OPTIONS}
              filterLabel="Filter RFQs by status"
              resultCount={filteredRows.length}
              resultLabel={(count) =>
                `${count} ${count === 1 ? "RFQ" : "RFQs"}`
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
                icon={DocumentIcon}
                title="No RFQs yet"
                description="New enquiries from the buyer will appear here."
                action={{
                  label: "Create a demo RFQ",
                  to: APP_ROUTES.rfqCreate,
                }}
              />
            ) : filteredRows.length === 0 ? (
              <EmptyState
                icon={DocumentIcon}
                title="No RFQs match"
                description="Try another search, status or currency."
                action={
                  hasFilters
                    ? { label: "Clear filters", onClick: clearFilters }
                    : undefined
                }
              />
            ) : (
              <ResponsiveDataTable
                ariaLabel="RFQs and quotations"
                rows={filteredRows}
                columns={columns}
                getRowKey={({ rfq }) => rfq.id}
                primaryLinkTo={({ rfq }) => getRfqDetailsPath(rfq.id)}
                linkViewTransition
                renderAction={(row) => {
                  const action = getPrimaryAction(row);
                  return (
                    <div className="flex items-center justify-end gap-2 md:ml-auto md:grid md:w-50 md:grid-cols-[40px_152px] md:items-center md:justify-end">
                      <DownloadButton
                        iconOnly
                        label={`Download ${row.rfq.id}`}
                        onDownload={() => downloadRfqBrief(row.rfq)}
                      />
                      <ButtonLink
                        to={action.to}
                        variant={action.variant}
                        viewTransition
                        aria-label={`${action.label} for ${row.rfq.id}`}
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
            Quotation deadlines close at 6:00 PM IST. After the deadline,
            quoting, revising and withdrawing are locked; downloads stay
            available.
          </PageNotice>
        </>
      )}
    </div>
  );
};

export default Rfqs;
