import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import Badge from "@/components/ui/Badge";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type { RfqFilter, RfqItem, RfqStatus } from "@/features/rfq/types";
import { rfqService } from "@/features/rfq/rfq.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { formatDate, formatQuantity } from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { cn } from "@/utils/cn";
import PageHeader from "@/components/common/PageHeader";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import ErrorState from "@/components/common/ErrorState";
import Panel from "@/components/ui/Panel";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import Button from "@/components/ui/Button";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import { ArrowRightIcon, ClockIcon, DocumentIcon } from "@/components/ui/icons";
import PageNotice from "@/components/common/PageNotice";
import EmptyState from "@/components/common/EmptyState";
import { useRfqModal } from "@/hooks/useRfqModal";

const ERROR_MESSAGE =
  "We couldn't load RFQs. Check your connection and try again.";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "awaiting_quote", label: "Awaiting quotation" },
  { value: "draft", label: "Draft" },
  { value: "submitted", label: "Submitted" },
] as const satisfies readonly FilterOption<RfqFilter>[];

const STATUS_LABELS: Record<RfqStatus, string> = {
  awaiting_quote: "Awaiting quotation",
  draft: "Draft",
  submitted: "Submitted",
};

const STATUS_TONES: Record<RfqStatus, "attention" | "neutral"> = {
  awaiting_quote: "attention",
  draft: "attention",
  submitted: "neutral",
};

const columns: readonly [
  ResponsiveColumn<RfqItem>,
  ...ResponsiveColumn<RfqItem>[],
] = [
  {
    key: "rfq",
    header: "RFQ / Requirement",
    render: (rfq) => (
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
    render: (rfq) => formatQuantity(rfq.quantity, rfq.unit),
  },
  {
    key: "quote-by",
    header: "Quote by",
    render: (rfq) => formatDate(rfq.quoteBy),
  },
  {
    key: "buyer",
    header: "Buyer",
    render: (rfq) => rfq.buyer || "—",
  },
  {
    key: "status",
    header: "Status",
    render: (rfq) => (
      <Badge tone={STATUS_TONES[rfq.status]} dot>
        {STATUS_LABELS[rfq.status]}
      </Badge>
    ),
  },
];

const Rfqs: FC = () => {
  const { state, retry } = useAsyncData(rfqService.getRfqs, ERROR_MESSAGE);
  const { openRfq } = useRfqModal();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<RfqFilter>("all");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const rfqs = state.status === "success" ? state.data : [];

  const filteredRfqs = useMemo(() => {
    return rfqs.filter((rfq) => {
      const matchesSearch =
        !debouncedSearch ||
        rfq.id.toLocaleLowerCase().includes(debouncedSearch) ||
        rfq.requirement.toLocaleLowerCase().includes(debouncedSearch);

      return matchesSearch && (status === "all" || rfq.status === status);
    });
  }, [rfqs, debouncedSearch, status]);

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>RFQs &amp; quotations · Supplier Portal</title>

      <PageHeader
        eyebrow="Sourcing"
        title="RFQs &amp; quotations"
        description="Review enquiries and submit your best offer to the ARB buying team."
      />

      {state.status === "loading" && (
        <ResponsiveTableSkeleton columnCount={5} />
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
              searchPlaceholder="Search RFQ number or requirement"
              searchLabel="Search RFQs by number or requirement"
              filterValue={status}
              onFilterChange={setStatus}
              filterOptions={FILTER_OPTIONS}
              filterLabel="Filter RFQs by status"
              resultCount={filteredRfqs.length}
            />
            {filteredRfqs.length === 0 ? (
              <EmptyState
                icon={DocumentIcon}
                title="No RFQs found"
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
                ariaLabel="RFQs and quotations"
                rows={filteredRfqs}
                columns={columns}
                getRowKey={(rfq) => rfq.id}
                renderAction={(rfq) => (
                  <Button
                    variant={
                      rfq.status === "awaiting_quote" ? "primary" : "secondary"
                    }
                    aria-label={`${rfq.status === "submitted" ? "View quote" : "Prepare quote"} for ${rfq.id}`}
                    className="whitespace-nowrap"
                    onClick={() => openRfq(rfq, retry)}
                  >
                    {rfq.status === "submitted"
                      ? "View quote"
                      : "Prepare quote"}
                    <ArrowRightIcon className="size-4" />
                  </Button>
                )}
                onAction={openRfq}
              />
            )}
          </Panel>

          <PageNotice icon={ClockIcon}>
            Quotation deadlines are shown in IST. Submitted quotations are
            reviewed by the ARB buyer.
          </PageNotice>
        </>
      )}
    </div>
  );
};

export default Rfqs;
