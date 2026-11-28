import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Button from "@/components/ui/Button";
import {
  CubeIcon,
  PlusIcon,
  ShieldIcon,
  UploadIcon,
} from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { catalogueService } from "@/features/catalogue/catalogue.service";
import {
  CatalogueGrid,
  CatalogueList,
} from "@/features/catalogue/components/CatalogueListings";
import CatalogueToolbar from "@/features/catalogue/components/CatalogueToolbar";
import CatalogueSkeleton from "@/features/catalogue/components/CatalogueSkeleton";
import type { CatalogueStatus } from "@/features/catalogue/types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/utils/cn";
import { useMemo, useState, type FC } from "react";
import { useCatalogueModal } from "@/hooks/useCatalogueModal";

const ERROR_MESSAGE =
  "We couldn't load your catalogue. Check your connection and try again.";

const Catalogue: FC = () => {
  const { state, retry } = useAsyncData(
    catalogueService.getListings,
    ERROR_MESSAGE,
  );
  const { openBulkUpload, openNewListing, openEditListing } =
    useCatalogueModal();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CatalogueStatus | "all">("all");
  const [view, setView] = useState<"list" | "grid">("list");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const items = useMemo(
    () => (state.status === "success" ? state.data : []),
    [state],
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !debouncedSearch ||
        item.name.toLocaleLowerCase().includes(debouncedSearch) ||
        (item.sku ?? "").toLocaleLowerCase().includes(debouncedSearch);

      return matchesSearch && (status === "all" || item.status === status);
    });
  }, [items, debouncedSearch, status]);

  const counts = {
    total: items.length,
    approved: items.filter((item) => item.status === "approved").length,
    review: items.filter((item) => item.status === "under_review").length,
    changes: items.filter((item) => item.status === "changes_requested").length,
  };

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Catalogue · Supplier Portal</title>

      <PageHeader
        eyebrow="Products & services"
        title="Your catalogue"
        description="Maintain your listings and keep your commercial details up to date."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => openBulkUpload(retry)}>
              <UploadIcon className="size-4" />
              Bulk upload
            </Button>

            <Button onClick={() => openNewListing(retry)}>
              <PlusIcon className="size-4" />
              New listing
            </Button>
          </div>
        }
      />

      {state.status === "loading" && <CatalogueSkeleton view={view} />}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          <div
            className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-secondary-text sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-2"
            aria-label="Catalogue status counts"
          >
            <span>
              <strong className="text-foreground">{counts.total}</strong> Total
              listings
            </span>
            <span>• {counts.approved} Approved</span>
            <span>• {counts.review} In review</span>
            <span>• {counts.changes} Need changes</span>
          </div>

          <Panel className="overflow-visible!">
            <CatalogueToolbar
              search={search}
              status={status}
              resultCount={filteredItems.length}
              view={view}
              onSearch={setSearch}
              onStatusChange={setStatus}
              onViewChange={setView}
            />
            {filteredItems.length === 0 ? (
              <EmptyState
                icon={CubeIcon}
                title="No listings found"
                description="Try another search or clear the status filter."
                action={{
                  label: "Clear search and filter",
                  onClick: () => {
                    setSearch("");
                    setStatus("all");
                  },
                }}
              />
            ) : view === "grid" ? (
              <CatalogueGrid
                items={filteredItems}
                onEdit={(item) => openEditListing(item, retry)}
              />
            ) : (
              <CatalogueList
                items={filteredItems}
                onEdit={(item) => openEditListing(item, retry)}
              />
            )}
          </Panel>

          <PageNotice icon={ShieldIcon}>
            Catalogue changes are reviewed before they update an approved
            listing.
          </PageNotice>
        </>
      )}
    </div>
  );
};

export default Catalogue;
