import {
  AlertIcon,
  ChatIcon,
  ChevronRightIcon,
  PlusIcon,
} from "@/assets/icons/icons";
import ActionBanner from "@/components/common/ActionBanner";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import HelpBanner from "@/components/common/HelpBanner";
import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import SummaryStrip from "@/components/record/SummaryStrip";
import type { SummaryItem } from "@/components/record/types";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import IconButton from "@/components/ui/IconButton";
import Panel from "@/components/ui/Panel";
import SupportStatusBadge from "@/features/support/components/SupportStatusBadge";
import {
  SUPPORT_FILTER_OPTIONS,
  SUPPORT_LIST_ERROR,
  SUPPORT_PRIORITY_OPTIONS,
} from "@/features/support/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type {
  SupportTicket,
  SupportTicketFilter,
} from "@/features/support/types";
import {
  categoryLabel,
  getSupportPermissions,
  isSupportFilter,
  matchesSupportSearch,
  priorityLabel,
} from "@/features/support/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format.utils";
import { getSupportCreatePath, getSupportTicketPath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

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
          {ticket.subject.trim() || "Untitled ticket"}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-secondary-text">
          {ticket.id}
          {ticket.priority !== "normal" && (
            <Badge tone={ticket.priority === "urgent" ? "danger" : "amber"}>
              {priorityLabel(ticket.priority)}
            </Badge>
          )}
        </p>
      </div>
    ),
  },
  {
    key: "category",
    header: "Category",
    render: (ticket) => categoryLabel(ticket.category),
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
      <SupportStatusBadge
        status={ticket.status}
        overdue={getSupportPermissions(ticket).responseOverdue}
      />
    ),
  },
];

const HOW_IT_WORKS = [
  "Raise a ticket — link it to the PO, invoice or shipment it's about.",
  "The right ARB team replies here. Answer any questions they ask.",
  "They mark it resolved. Confirm it's fixed, or reopen it within 14 days.",
  "If a reply is late, escalate the ticket to a team lead.",
];

const SupportTickets: FC = () => {
  const navigate = useNavigate();
  const { state, retry } = useAsyncData(
    supportTicketsService.getTickets,
    SUPPORT_LIST_ERROR,
  );

  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const statusParam = params.get("status");
  const status: SupportTicketFilter = isSupportFilter(statusParam)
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

  const records = useMemo(
    () => (state.status === "success" ? state.data : []),
    [state],
  );

  const filtered = useMemo(
    () =>
      records.filter(
        (ticket) =>
          matchesSupportSearch(ticket, query) &&
          (status === "all" || ticket.status === status),
      ),
    [records, query, status],
  );

  const { summary, awaiting, toConfirm, overdue } = useMemo(() => {
    const count = (value: SupportTicketFilter) =>
      records.filter((ticket) => ticket.status === value).length;
    const items: SummaryItem<SupportTicketFilter>[] = [
      {
        id: "reply",
        label: "Needs your reply",
        value: count("awaiting_reply"),
        filter: "awaiting_reply",
        highlight: true,
      },
      {
        id: "open",
        label: "With support",
        value: count("open"),
        filter: "open",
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
        value: count("closed"),
        filter: "closed",
      },
    ];
    return {
      summary: items,
      awaiting: records.filter((t) => t.status === "awaiting_reply"),
      toConfirm: records.filter((t) => t.status === "resolved"),
      overdue: records.filter((t) => getSupportPermissions(t).canEscalate),
    };
  }, [records]);

  const openTicket = (ticketId: string) =>
    navigate(getSupportTicketPath(ticketId), { viewTransition: true });

  const banner =
    awaiting.length > 0
      ? {
          title: `${awaiting.length} ticket${awaiting.length === 1 ? " needs" : "s need"} your reply.`,
          description: "ARB support is waiting for information from you.",
          label: "Reply now",
          id: awaiting[0].id,
        }
      : toConfirm.length > 0
        ? {
            title: `${toConfirm.length} ticket${toConfirm.length === 1 ? " was" : "s were"} resolved.`,
            description:
              "Confirm the fix, or reopen if the problem is still there.",
            label: "Review",
            id: toConfirm[0].id,
          }
        : overdue.length > 0
          ? {
              title: `${overdue.length} ticket${overdue.length === 1 ? " is" : "s are"} past the response target.`,
              description: "You can escalate to a team lead.",
              label: "Open ticket",
              id: overdue[0].id,
            }
          : null;

  const hasFilters = Boolean(search || status !== "all");

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Support tickets · Supplier Portal</title>

      <PageHeader
        eyebrow="We're here to help"
        title="Support tickets"
        description="Keep every question and follow-up connected to the right document."
        actions={
          <ButtonLink to={getSupportCreatePath()} viewTransition>
            <PlusIcon className="size-4" />
            Raise a ticket
          </ButtonLink>
        }
      />

      {state.status === "success" && banner && (
        <ActionBanner
          tone="warning"
          icon={AlertIcon}
          title={banner.title}
          description={banner.description}
          action={{ label: banner.label, onClick: () => openTicket(banner.id) }}
        />
      )}

      {state.status === "loading" && (
        <ResponsiveTableSkeleton
          columnCount={5}
          rowCount={4}
          actionType="icon"
          ariaLabel="Loading support tickets"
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
              searchPlaceholder="Search ticket, subject or document"
              searchLabel="Search support tickets by ticket number, subject, category, team or related document"
              filterValue={status}
              onFilterChange={(value) => setParam("status", value, "all")}
              filterOptions={SUPPORT_FILTER_OPTIONS}
              filterLabel="Filter support tickets by status"
              resultCount={filtered.length}
              resultLabel={(count) =>
                `${count} ${count === 1 ? "ticket" : "tickets"}`
              }
            />

            {records.length === 0 ? (
              <EmptyState
                icon={ChatIcon}
                title="No support tickets yet"
                description="Questions you raise from any order, invoice or shipment appear here."
                action={{ label: "Raise a ticket", to: getSupportCreatePath() }}
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={ChatIcon}
                title="No support tickets match"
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
                ariaLabel="Support tickets"
                rows={filtered}
                columns={columns}
                getRowKey={(ticket) => ticket.id}
                primaryLinkTo={(ticket) => getSupportTicketPath(ticket.id)}
                linkViewTransition
                initialPageSize={10}
                pageSizeOptions={[5, 10, 20, 50]}
                renderAction={(ticket) => (
                  <IconButton
                    icon={<ChevronRightIcon className="size-5" />}
                    onClick={() => openTicket(ticket.id)}
                    aria-label={`Open ticket ${ticket.id}`}
                  />
                )}
              />
            )}
          </Panel>

          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-foreground">
                How support works
              </h2>
              <ol className="mt-4 space-y-3 text-sm text-secondary-text">
                {HOW_IT_WORKS.map((step, index) => (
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
                Response targets
              </h2>
              <ul className="mt-4 space-y-3">
                {SUPPORT_PRIORITY_OPTIONS.map((option) => (
                  <li
                    key={option.value}
                    className="flex items-start justify-between gap-4 rounded-xl border border-border px-4 py-3"
                  >
                    <span className="text-sm font-medium text-foreground">
                      {option.label}
                    </span>
                    <span className="text-right text-xs text-secondary-text">
                      {option.description}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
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
