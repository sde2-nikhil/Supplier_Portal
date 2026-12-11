import { ClipboardIcon, PlusIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SummaryStrip from "@/components/record/SummaryStrip";
import type { SummaryItem } from "@/components/record/types";
import ButtonLink from "@/components/ui/ButtonLink";
import Panel from "@/components/ui/Panel";
import RequestStatusBadge from "@/features/business-settings/components/requests/RequestStatusBadge";
import {
  REQUEST_FILTER_OPTIONS,
  REQUEST_KIND_LABELS,
} from "@/features/business-settings/requestConstants";
import {
  getRequestSummary,
  matchesRequestFilter,
} from "@/features/business-settings/requestUtils";
import type {
  BusinessRequest,
  BusinessRequestFilter,
} from "@/features/business-settings/types";
import { formatDate } from "@/utils/format.utils";
import {
  getBusinessRequestCreatePath,
  getBusinessRequestPath,
} from "@/utils/routes";
import { type FC } from "react";

interface RequestsSectionProps {
  requests: readonly BusinessRequest[];
  filter: BusinessRequestFilter;
  onFilterChange: (filter: BusinessRequestFilter) => void;
}

const columns: readonly [
  ResponsiveColumn<BusinessRequest>,
  ...ResponsiveColumn<BusinessRequest>[],
] = [
  {
    key: "request",
    header: "Request",
    render: (request) => (
      <span className="block min-w-0">
        <span className="block font-semibold text-foreground">
          {request.title}
        </span>
        <span className="mt-1 block text-xs text-secondary-text">
          {request.id} · {getRequestSummary(request)}
        </span>
      </span>
    ),
  },
  {
    key: "type",
    header: "Type",
    render: (request) => REQUEST_KIND_LABELS[request.kind],
  },
  {
    key: "status",
    header: "Status",
    render: (request) => <RequestStatusBadge request={request} />,
  },
  {
    key: "updated",
    header: "Updated",
    render: (request) => formatDate(request.lastUpdated),
  },
];

const RequestsSection: FC<RequestsSectionProps> = ({
  requests,
  filter,
  onFilterChange,
}) => {
  const count = (value: BusinessRequestFilter) =>
    requests.filter((request) => matchesRequestFilter(request, value)).length;

  const summary: SummaryItem<BusinessRequestFilter>[] = [
    {
      id: "needs",
      label: "Needs your reply",
      value: count("needs_action"),
      filter: "needs_action",
      highlight: true,
    },
    { id: "open", label: "In progress", value: count("open"), filter: "open" },
    { id: "closed", label: "Closed", value: count("closed"), filter: "closed" },
    { id: "all", label: "All requests", value: requests.length, filter: "all" },
  ];

  const visible = requests.filter((request) =>
    matchesRequestFilter(request, filter),
  );
  const filterLabel = REQUEST_FILTER_OPTIONS.find(
    (option) => option.value === filter,
  )?.label;

  return (
    <div className="space-y-6">
      <SummaryStrip
        items={summary}
        activeFilter={filter}
        resetValue="all"
        onSelect={onFilterChange}
      />

      <Panel className="overflow-visible!">
        <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-foreground">
              Change requests
            </h2>
            <p className="mt-1 text-sm text-secondary-text">
              Profile, address and bank changes ARB reviews, plus team
              invitations.
            </p>
          </div>
          <ButtonLink
            to={getBusinessRequestCreatePath()}
            viewTransition
            className="group self-start sm:self-center"
          >
            <PlusIcon className="size-4 transition-transform duration-200 group-hover:rotate-90" />
            New request
          </ButtonLink>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={ClipboardIcon}
            title={
              requests.length === 0
                ? "No change requests yet"
                : `Nothing under “${filterLabel}”`
            }
            description={
              requests.length === 0
                ? "When you ask ARB to change your profile, addresses or bank account, it shows up here."
                : "Try another filter to see the rest of your requests."
            }
            action={
              requests.length === 0
                ? {
                    label: "Start a request",
                    to: getBusinessRequestCreatePath(),
                  }
                : { label: "Show all", onClick: () => onFilterChange("all") }
            }
          />
        ) : (
          <ResponsiveDataTable
            key={filter}
            ariaLabel="Business change requests"
            columns={columns}
            rows={visible}
            getRowKey={(request) => request.id}
            primaryLinkTo={(request) => getBusinessRequestPath(request.id)}
            linkViewTransition
            showPagination={visible.length > 10}
          />
        )}
      </Panel>
    </div>
  );
};

export default RequestsSection;
