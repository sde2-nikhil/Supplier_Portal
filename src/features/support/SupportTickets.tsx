import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import HelpBanner from "@/components/common/HelpBanner";
import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import type { FilterOption } from "@/components/ui/FilterSelect";
import IconButton from "@/components/ui/IconButton";
import { ChatIcon, ChevronRightIcon, PlusIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import {
  type SupportTicket,
  type SupportTicketCategory,
  type SupportTicketFilter,
  type SupportTicketStatus,
} from "@/features/support/types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSupportTicketModal } from "@/hooks/useSupportTicketModal";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";

const ERROR_MESSAGE =
  "We couldn't load support tickets. Check your connection and try again.";

const CATEGORY_LABELS: Record<SupportTicketCategory, string> = {
  onboarding: "Onboarding",
  catalogue: "Catalogue",
  quotation: "Quotation",
  order: "Order",
  shipment: "Shipment",
  invoice: "Invoice",
  payment: "Payment",
  account_statement: "Account statement",
  portal_issue: "Portal issue",
  return: "Return / credit adjustment",
};

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "awaiting_reply", label: "Awaiting your reply" },
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
] as const satisfies readonly FilterOption<SupportTicketFilter>[];

const STATUS_LABELS: Record<SupportTicketStatus, string> = {
  awaiting_reply: "Awaiting your reply",
  open: "Open",
  resolved: "Resolved",
};

const STATUS_TONES: Record<SupportTicketStatus, "danger" | "info" | "success"> =
  {
    awaiting_reply: "danger",
    open: "info",
    resolved: "success",
  };

const getTicketSubject = (ticket: SupportTicket) =>
  ticket.subject.trim() || "Untitled ticket";

const columns: readonly [
  ResponsiveColumn<SupportTicket>,
  ...ResponsiveColumn<SupportTicket>[],
] = [
  {
    key: "ticket",
    header: "Ticket",
    render: (ticket) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">
          {getTicketSubject(ticket)}
        </p>
        <p className="mt-1 text-xs text-secondary-text">
          {ticket.id.trim() || "Ticket ID unavailable"}
        </p>
      </div>
    ),
  },
  {
    key: "category",
    header: "Category",
    render: (ticket) => CATEGORY_LABELS[ticket.category] ?? "Other",
  },
  {
    key: "related-document",
    header: "Related document",
    render: (ticket) => ticket.relatedDocument?.trim() || "—",
  },
  {
    key: "last-updated",
    header: "Last updated",
    render: (ticket) => formatDate(ticket.lastUpdated),
  },
  {
    key: "status",
    header: "Status",
    render: (ticket) => (
      <Badge tone={STATUS_TONES[ticket.status]} dot>
        {STATUS_LABELS[ticket.status] ?? "Unknown status"}
      </Badge>
    ),
  },
];

const SupportTickets: FC = () => {
  const { state, retry } = useAsyncData(
    supportTicketsService.getTickets,
    ERROR_MESSAGE,
  );
  const { openSupportTicket, openSupportConversation } =
    useSupportTicketModal();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SupportTicketFilter>("all");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const tickets = state.status === "success" ? state.data : [];
  const hasFilters = search.trim().length > 0 || status !== "all";

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchableText = [
        ticket.id,
        ticket.subject,
        ticket.category,
        ticket.relatedDocument,
      ]
        .map((value) => String(value ?? "").toLocaleLowerCase())
        .join(" ");

      const matchesSearch =
        !debouncedSearch || searchableText.includes(debouncedSearch);
      const matchesStatus = status === "all" || ticket.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [tickets, debouncedSearch, status]);

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
  };

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Support tickets · Supplier Portal</title>

      <PageHeader
        eyebrow="We're here to help"
        title="Support tickets"
        description="Keep every question and follow-up connected to the right document."
        actions={
          <Button
            type="button"
            onClick={() =>
              openSupportTicket({
                eyebrow: "We're here to help",
                title: "Raise a support ticket",
                description: "Tell us what you need help with.",
                initialCategory: "order",
                onCreated: retry,
              })
            }
          >
            <PlusIcon className="size-4" />
            Raise a ticket
          </Button>
        }
      />

      {state.status === "loading" && (
        <ResponsiveTableSkeleton
          columnCount={5}
          rowCount={3}
          actionType="icon"
          ariaLabel="Loading support tickets"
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
            searchPlaceholder="Search ticket number or subject"
            searchLabel="Search support tickets by ticket number, subject, category, or related document"
            filterValue={status}
            onFilterChange={setStatus}
            filterOptions={FILTER_OPTIONS}
            filterLabel="Filter support tickets by status"
            resultCount={filteredTickets.length}
          />

          {filteredTickets.length === 0 ? (
            <EmptyState
              icon={ChatIcon}
              title={
                hasFilters
                  ? "No support tickets found"
                  : "No support tickets yet"
              }
              description={
                hasFilters
                  ? "Try another search or status filter."
                  : "Your support tickets will appear here."
              }
              action={
                hasFilters
                  ? {
                      label: "Clear search and filter",
                      onClick: clearFilters,
                    }
                  : undefined
              }
            />
          ) : (
            <ResponsiveDataTable
              ariaLabel="Support tickets"
              rows={filteredTickets}
              columns={columns}
              getRowKey={(ticket) => ticket.id}
              renderAction={(ticket) => (
                <IconButton
                  icon={<ChevronRightIcon className="size-5" />}
                  onClick={() => openSupportConversation(ticket, retry)}
                  aria-label={`Open ${ticket.id}`}
                />
              )}
              onAction={openSupportConversation}
            />
          )}
        </Panel>
      )}

      <HelpBanner
        title="You might find your answer here"
        description="Browse common questions and step-by-step guides."
        actionLabel="Visit help centre"
      />
    </div>
  );
};

export default SupportTickets;
