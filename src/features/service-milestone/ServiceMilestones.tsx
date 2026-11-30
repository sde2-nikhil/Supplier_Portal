import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import type { FilterOption } from "@/components/ui/FilterSelect";
import { ArrowRightIcon, WrenchIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { serviceMilestonesService } from "@/features/service-milestone/serviceMilestones.service";
import type {
  MilestoneStatus,
  ServiceMilestone,
  ServiceMilestoneFilter,
} from "@/features/service-milestone/types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";
import { useServiceMilestoneModal } from "@/hooks/useServiceMilestoneModal";

const ERROR_MESSAGE =
  "We couldn't load service milestones. Check your connection and try again.";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "ready_to_submit", label: "Ready to submit" },
  { value: "under_review", label: "Under review" },
  { value: "accepted", label: "Accepted" },
  { value: "changes_requested", label: "Changes requested" },
] as const satisfies readonly FilterOption<ServiceMilestoneFilter>[];

const STATUS_PRESENTATION: Record<
  MilestoneStatus,
  { label: string; tone: "info" | "success" | "danger" | "warning" }
> = {
  ready_to_submit: { label: "Ready to submit", tone: "danger" },
  under_review: { label: "Under review", tone: "info" },
  accepted: { label: "Accepted", tone: "success" },
  changes_requested: { label: "Changes requested", tone: "warning" },
};

const getMilestoneTitle = (milestone: ServiceMilestone) =>
  milestone.title?.trim() || "Untitled milestone";

const columns: readonly [
  ResponsiveColumn<ServiceMilestone>,
  ...ResponsiveColumn<ServiceMilestone>[],
] = [
  {
    key: "milestone",
    header: "Milestone",
    render: (milestone) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">
          {getMilestoneTitle(milestone)}
        </p>
        <p className="mt-1 text-xs text-secondary-text">
          {milestone.id?.trim() || "Milestone ID unavailable"}
        </p>
      </div>
    ),
  },
  {
    key: "purchase-order",
    header: "Purchase order",
    render: (milestone) => milestone.purchaseOrderId?.trim() || "—",
  },
  {
    key: "due-date",
    header: "Due date",
    render: (milestone) => formatDate(milestone.dueDate),
  },
  {
    key: "value",
    header: "Value",
    cellClassName: "tabular-nums",
    render: (milestone) =>
      formatCurrency(milestone.value, milestone.currency || "USD"),
  },
  {
    key: "status",
    header: "Status",
    render: (milestone) => {
      const presentation = STATUS_PRESENTATION[milestone.status] ?? {
        label: "Unknown status",
        tone: "neutral" as const,
      };

      return (
        <Badge tone={presentation.tone} dot>
          {presentation.label}
        </Badge>
      );
    },
  },
];

const ServiceMilestones: FC = () => {
  const { state, retry } = useAsyncData(
    serviceMilestonesService.getServiceMilestones,
    ERROR_MESSAGE,
  );

  const { openServiceMilestone } = useServiceMilestoneModal();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ServiceMilestoneFilter>("all");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const milestones = state.status === "success" ? state.data : [];
  const hasFilters = search.trim().length > 0 || status !== "all";

  const filteredMilestones = useMemo(() => {
    const query = debouncedSearch.trim().toLocaleLowerCase();

    return milestones.filter((milestone) => {
      const searchableText = [
        milestone.title,
        milestone.id,
        milestone.purchaseOrderId,
      ]
        .map((value) => String(value ?? "").toLocaleLowerCase())
        .join(" ");

      const matchesSearch = !query || searchableText.includes(query);
      const matchesStatus = status === "all" || milestone.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [milestones, debouncedSearch, status]);

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Service milestones · Supplier Portal</title>

      <PageHeader
        eyebrow="Service fulfilment"
        title="Service milestones"
        description="Share completion evidence and track ARB acceptance."
      />

      <PageNotice icon={WrenchIcon} tone="success">
        Service milestones are available for service and mixed purchase orders.
        No stock movement is created.
      </PageNotice>

      {state.status === "loading" && (
        <ResponsiveTableSkeleton
          columnCount={5}
          rowCount={3}
          actionType="button"
          ariaLabel="Loading service milestones"
        />
      )}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <Panel className="overflow-visible!">
          <SearchFilterToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search milestones"
            searchLabel="Search service milestones by name, ID, or purchase order"
            filterValue={status}
            onFilterChange={setStatus}
            filterOptions={FILTER_OPTIONS}
            filterLabel="Filter service milestones by status"
            resultCount={filteredMilestones.length}
          />

          {filteredMilestones.length === 0 ? (
            <EmptyState
              icon={WrenchIcon}
              title={
                hasFilters
                  ? "No service milestones found"
                  : "No service milestones yet"
              }
              description={
                hasFilters
                  ? "Try another search or status filter."
                  : "Milestones will appear here for service and mixed purchase orders."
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
              ariaLabel="Service milestones"
              rows={filteredMilestones}
              columns={columns}
              getRowKey={(milestone) => milestone.id}
              renderAction={(milestone) => {
                const needsSubmission =
                  milestone.status === "ready_to_submit" ||
                  milestone.status === "changes_requested";
                const label = needsSubmission ? "Submit work" : "View detail";

                return (
                  <Button
                    type="button"
                    variant="secondary"
                    aria-label={`${label} for ${getMilestoneTitle(milestone)}`}
                    className="shrink-0 whitespace-nowrap px-3 text-xs sm:text-sm"
                    onClick={() => openServiceMilestone(milestone, retry)}
                  >
                    {label}
                    <ArrowRightIcon className="size-4" />
                  </Button>
                );
              }}
              onAction={openServiceMilestone}
            />
          )}
        </Panel>
      )}
    </div>
  );
};

export default ServiceMilestones;
