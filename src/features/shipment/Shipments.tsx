import { GlobeIcon, PlusIcon, TruckIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import FlagIcon from "@/components/common/FlagIcon";
import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import SummaryStrip from "@/components/record/SummaryStrip";
import type { SummaryItem } from "@/components/record/types";
import ButtonLink from "@/components/ui/ButtonLink";
import FilterSelect from "@/components/ui/FilterSelect";
import Panel from "@/components/ui/Panel";
import ShipmentCard from "@/features/shipment/components/ShipmentCard";
import ShipmentsSkeleton from "@/features/shipment/components/ShipmentsSkeleton";
import {
  BUYER_COUNTRY_ISO,
  ERROR_MESSAGE_SHIPMENT,
  SHIPMENT_FILTER_OPTIONS,
  SHIPMENT_LANE_OPTIONS,
} from "@/features/shipment/constants";
import { shipmentsService } from "@/features/shipment/shipments.service";
import type {
  ShipmentFilter,
  ShipmentLaneFilter,
} from "@/features/shipment/types";
import {
  countryIsoFromName,
  getLane,
  isFilter,
  isLane,
  matchesShipmentSearch,
} from "@/features/shipment/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useAuth } from "@/hooks/useAuth";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import { getShipmentCreatePath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { useSearchParams } from "react-router-dom";

const Shipments: FC = () => {
  const { session } = useAuth();
  const { state, retry } = useAsyncData(
    shipmentsService.getShipments,
    ERROR_MESSAGE_SHIPMENT,
  );

  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const statusParam = params.get("status");
  const laneParam = params.get("lane");
  const status: ShipmentFilter = isFilter(statusParam) ? statusParam : "all";
  const lane: ShipmentLaneFilter = isLane(laneParam) ? laneParam : "all";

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
  const shipments = useMemo(
    () => (state.status === "success" ? state.data : []),
    [state],
  );

  const filtered = useMemo(
    () =>
      shipments.filter(
        (view) =>
          matchesShipmentSearch(view, query) &&
          (status === "all" || view.status === status) &&
          (lane === "all" || view.lane === lane),
      ),
    [shipments, query, status, lane],
  );

  const summary = useMemo<SummaryItem<ShipmentFilter>[]>(() => {
    const count = (value: ShipmentFilter) =>
      shipments.filter((view) => view.status === value).length;
    return [
      {
        id: "action",
        label: "Action needed",
        value: count("action_needed"),
        filter: "action_needed",
        highlight: true,
      },
      {
        id: "booked",
        label: "Waiting for pickup",
        value: count("booked"),
        filter: "booked",
      },
      {
        id: "transit",
        label: "In transit",
        value: count("in_transit"),
        filter: "in_transit",
      },
      {
        id: "delivered",
        label: "Received",
        value: count("delivered"),
        filter: "delivered",
      },
    ];
  }, [shipments]);

  const laneOptions = useMemo(
    () =>
      SHIPMENT_LANE_OPTIONS.map((option) => ({
        ...option,
        label:
          option.value === "all"
            ? option.label
            : `${option.label} (${shipments.filter((view) => view.lane === option.value).length})`,
      })),
    [shipments],
  );

  const supplierIso = countryIsoFromName(session?.supplier.country);
  const supplierLane = supplierIso
    ? getLane(supplierIso, BUYER_COUNTRY_ISO)
    : null;
  const hasFilters = Boolean(search || status !== "all" || lane !== "all");

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Shipments · Supplier Portal</title>

      <PageHeader
        eyebrow="Fulfilment"
        title="Shipments"
        description="Book dispatches, share documents and keep the buyer posted until the goods are received."
        actions={
          <ButtonLink to={getShipmentCreatePath()} viewTransition>
            <PlusIcon className="size-4" />
            Create shipment
          </ButtonLink>
        }
      />

      {state.status === "loading" && <ShipmentsSkeleton />}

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
              searchPlaceholder="Search shipment, PO, carrier or tracking"
              searchLabel="Search shipments by number, purchase order, product, carrier or tracking number"
              filterValue={status}
              onFilterChange={(value) => setParam("status", value, "all")}
              filterOptions={SHIPMENT_FILTER_OPTIONS}
              filterLabel="Filter shipments by status"
              resultCount={filtered.length}
              resultLabel={(count) =>
                `${count} ${count === 1 ? "shipment" : "shipments"}`
              }
              extraFilters={
                <FilterSelect<ShipmentLaneFilter>
                  value={lane}
                  onChange={(value) => setParam("lane", value, "all")}
                  options={laneOptions}
                  label="Filter shipments by lane"
                  containerClassName="w-full"
                />
              }
            />

            {shipments.length === 0 ? (
              <EmptyState
                icon={TruckIcon}
                title="No shipments yet"
                description="Create a shipment when you dispatch goods against an accepted purchase order."
                action={{
                  label: "Create shipment",
                  to: getShipmentCreatePath(),
                }}
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={TruckIcon}
                title="No shipments match"
                description="Try another search, status or lane."
                action={
                  hasFilters
                    ? {
                        label: "Clear filters",
                        onClick: () =>
                          setParams(new URLSearchParams(), { replace: true }),
                      }
                    : undefined
                }
              />
            ) : (
              <div>
                {filtered.map((view, index) => (
                  <ShipmentCard key={view.id} view={view} index={index} />
                ))}
              </div>
            )}
          </Panel>

          {supplierIso && supplierLane && (
            <PageNotice icon={GlobeIcon}>
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <FlagIcon iso={supplierIso} className="text-base" />
                {session?.supplier.name} ships from {session?.supplier.country}.{" "}
                {supplierLane === "domestic"
                  ? "New shipments default to domestic road transport with an e-way bill. Pick another origin country for imports."
                  : "New shipments default to international freight — keep the commercial invoice, HS code and certificate of origin ready for customs."}
              </span>
            </PageNotice>
          )}
        </>
      )}
    </div>
  );
};

export default Shipments;
