import PageHeader from "@/components/common/PageHeader";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Button from "@/components/ui/Button";
import type { FilterOption } from "@/components/ui/FilterSelect";
import { PlusIcon, TruckIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import ShipmentCard from "@/features/shipment/components/ShipmentCard";
import ShipmentsSkeleton from "@/features/shipment/components/ShipmentsSkeleton";
import { shipmentsService } from "@/features/shipment/shipments.service";
import type { ShipmentFilter } from "@/features/shipment/types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import { useMemo, useState, type FC } from "react";
import { useShipmentModal } from "@/hooks/useShipmentModal";

const ERROR_MESSAGE =
  "We couldn't load shipments. Check your connection and try again.";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "in_transit", label: "In transit" },
  { value: "receipt_in_progress", label: "Receipt in progress" },
  { value: "delivered", label: "Delivered" },
] as const satisfies readonly FilterOption<ShipmentFilter>[];

const Shipments: FC = () => {
  const { state, retry } = useAsyncData(
    shipmentsService.getShipments,
    ERROR_MESSAGE,
  );

  const { openCreateShipment, openShipmentTracking } = useShipmentModal();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ShipmentFilter>("all");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const shipments = state.status === "success" ? state.data : [];

  const filteredShipments = useMemo(() => {
    return shipments.filter((shipment) => {
      const matchesSearch =
        !debouncedSearch ||
        shipment.id.toLocaleLowerCase().includes(debouncedSearch) ||
        shipment.purchaseOrderId
          .toLocaleLowerCase()
          .includes(debouncedSearch) ||
        shipment.description.toLocaleLowerCase().includes(debouncedSearch);

      return matchesSearch && (status === "all" || shipment.status === status);
    });
  }, [shipments, debouncedSearch, status]);

  const hasFilters = search.trim().length > 0 || status !== "all";

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Shipments · Supplier Portal</title>

      <PageHeader
        eyebrow="Fulfilment"
        title="Shipments"
        description="Plan dispatches, share documents and track your delivery progress."
        actions={
          <Button onClick={() => openCreateShipment(retry)}>
            <PlusIcon className="size-4" />
            Create shipment
          </Button>
        }
      />

      {state.status === "loading" && <ShipmentsSkeleton />}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <Panel className="overflow-visible!">
          <SearchFilterToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search shipment or purchase order"
            searchLabel="Search shipments by shipment number, purchase order, or description"
            filterValue={status}
            onFilterChange={setStatus}
            filterOptions={FILTER_OPTIONS}
            filterLabel="Filter shipments by status"
            resultCount={filteredShipments.length}
          />

          {filteredShipments.length === 0 ? (
            <EmptyState
              icon={TruckIcon}
              title={hasFilters ? "No shipments found" : "No shipments yet"}
              description={
                hasFilters
                  ? "Try another search or clear the status filter."
                  : "New shipments will appear here when they are created."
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
            <div>
              {filteredShipments.map((shipment, index) => (
                <ShipmentCard
                  key={`${shipment.id || "shipment"}-${index}`}
                  shipment={shipment}
                  onViewTracking={(selected) =>
                    openShipmentTracking(selected, retry)
                  }
                />
              ))}
            </div>
          )}
        </Panel>
      )}
    </div>
  );
};

export default Shipments;
