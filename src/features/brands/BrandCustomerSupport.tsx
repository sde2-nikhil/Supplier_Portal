import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import {
  CATEGORY_OPTIONS,
  SUPPORT_STATUS_PRESENTATION,
} from "@/components/modal/supportModal/constants";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import type { FilterOption } from "@/components/ui/FilterSelect";
import FilterSelect from "@/components/ui/FilterSelect";
import IconButton from "@/components/ui/IconButton";
import { ChatIcon, ChevronRightIcon, PlusIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import {
  ERROR_MESSAGE_SUPPORT,
  STATUS_OPTIONS_SUPPORT,
} from "@/features/brands/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type {
  SupportTicket,
  SupportTicketFilter,
} from "@/features/support/types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSupportTicketModal } from "@/hooks/useSupportTicketModal";
import { formatDate } from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";

const ticketColumns: readonly [
  ResponsiveColumn<SupportTicket>,
  ...ResponsiveColumn<SupportTicket>[],
] = [
  {
    key: "ticket",
    header: "Ticket",
    render: (ticket) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">
          {ticket.subject || "Untitled ticket"}
        </p>
        <p className="mt-1 text-xs text-secondary-text">{ticket.id}</p>
      </div>
    ),
  },
  {
    key: "brand",
    header: "Brand",
    render: (ticket) => ticket.relatedDocument || "—",
  },
  {
    key: "category",
    header: "Category",
    render: (ticket) =>
      CATEGORY_OPTIONS.find((option) => option.value === ticket.category)
        ?.label ?? "Other",
  },
  {
    key: "updated",
    header: "Last updated",
    render: (ticket) => formatDate(ticket.lastUpdated),
  },
  {
    key: "status",
    header: "Status",
    render: (ticket) => {
      const presentation = SUPPORT_STATUS_PRESENTATION[ticket.status];
      return (
        <Badge tone={presentation.tone} dot>
          {presentation.label}
        </Badge>
      );
    },
  },
];

const BrandCustomerSupport: FC = () => {
  const { state, retry } = useAsyncData(
    supportTicketsService.getTickets,
    ERROR_MESSAGE_SUPPORT,
  );
  const { openSupportTicket, openSupportConversation } =
    useSupportTicketModal();

  const { approvedBrandNames: brands } = useBrandAccess();
  const brandFilterOptions: readonly FilterOption<string>[] = [
    { value: "all", label: "All brands" },
    ...brands.map((brand) => ({ value: brand, label: brand })),
  ];

  const [brandFilter, setBrandFilter] = useState("all");
  const [brandForNewTicket, setBrandForNewTicket] = useState(brands[0] ?? "");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SupportTicketFilter>("all");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const tickets = useMemo(
    () => (state.status === "success" ? state.data : []),
    [state],
  );

  const brandTickets = useMemo(() => {
    const brandNames = new Set(
      brands.map((brand) => brand.toLocaleLowerCase()),
    );

    return tickets.filter((ticket) => {
      const relatedBrand = ticket.relatedDocument?.trim() ?? "";
      const matchesKnownBrand = brandNames.has(
        relatedBrand.toLocaleLowerCase(),
      );
      const matchesSelectedBrand =
        brandFilter === "all" ||
        relatedBrand.toLocaleLowerCase() === brandFilter.toLocaleLowerCase();
      const searchable = [
        ticket.id,
        ticket.subject,
        ticket.category,
        relatedBrand,
      ]
        .map((value) => String(value ?? "").toLocaleLowerCase())
        .join(" ");

      return (
        matchesKnownBrand &&
        matchesSelectedBrand &&
        (!debouncedSearch || searchable.includes(debouncedSearch)) &&
        (status === "all" || ticket.status === status)
      );
    });
  }, [tickets, brands, brandFilter, debouncedSearch, status]);

  const openNewTicket = () => {
    if (!brandForNewTicket) return;

    openSupportTicket({
      eyebrow: "Brand customer support",
      title: "Raise a brand support ticket",
      description:
        "Choose the existing support category that best matches your brand question. The selected brand is added as the related record.",
      initialSubject: `Brand support: ${brandForNewTicket}`,
      initialCategory: "catalogue",
      initialRelatedDocument: brandForNewTicket,
      onCreated: retry,
    });
  };

  return (
    <div className={`mx-auto space-y-6 ${PAGE_MAX_WIDTH}`}>
      <title>Brand Customer Support · Supplier Portal</title>

      <PageHeader
        eyebrow="Brands"
        title="Brand Customer Support"
        description="Create and track support conversations related to your brands."
        actions={
          <div className="flex w-full items-center gap-2 sm:w-auto">
            {brands.length > 0 && (
              <FilterSelect
                value={brandForNewTicket}
                onChange={setBrandForNewTicket}
                options={brands.map((brand) => ({
                  value: brand,
                  label: brand,
                }))}
                label="Brand for new ticket"
                isIcon={false}
                containerClassName="min-w-0 flex-1 sm:w-48 sm:flex-none"
              />
            )}
            <Button
              onClick={openNewTicket}
              disabled={!brandForNewTicket}
              className="h-11 shrink-0"
            >
              <PlusIcon className="size-4" />
              Raise a ticket
            </Button>
          </div>
        }
      />

      {state.status === "loading" && (
        <Panel className="p-6 text-sm text-secondary-text" role="status">
          Loading brand support tickets…
        </Panel>
      )}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <Panel className="overflow-visible!">
          <SearchFilterToolbar
            density="compact"
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search ticket or subject"
            searchLabel="Search brand support tickets by ticket ID, subject, category, or brand"
            filterValue={status}
            onFilterChange={setStatus}
            filterOptions={STATUS_OPTIONS_SUPPORT}
            filterLabel="Filter brand support tickets by status"
            resultCount={brandTickets.length}
            resultLabel={(count) =>
              `${count} ${count === 1 ? "ticket" : "tickets"}`
            }
            extraFilters={
              <FilterSelect
                value={brandFilter}
                onChange={setBrandFilter}
                options={brandFilterOptions}
                label="Filter tickets by brand"
                isIcon={false}
                containerClassName="w-full"
              />
            }
          />

          {brands.length === 0 ? (
            <EmptyState
              icon={ChatIcon}
              title="No brands available"
              description="Register a brand before raising a brand support ticket."
            />
          ) : brandTickets.length === 0 ? (
            <EmptyState
              icon={ChatIcon}
              title="No brand support tickets found"
              description="Raise a ticket for a selected brand, or adjust your search and filters."
              action={{
                label: "Raise a ticket",
                onClick: openNewTicket,
              }}
            />
          ) : (
            <ResponsiveDataTable
              ariaLabel="Brand support tickets"
              rows={brandTickets}
              columns={ticketColumns}
              getRowKey={(ticket) => ticket.id}
              renderAction={(ticket) => (
                <IconButton
                  icon={<ChevronRightIcon className="size-5" />}
                  onClick={() => openSupportConversation(ticket, retry)}
                  aria-label={`Open conversation for ${ticket.id}`}
                />
              )}
              onAction={(ticket) => openSupportConversation(ticket, retry)}
            />
          )}
        </Panel>
      )}
    </div>
  );
};

export default BrandCustomerSupport;
