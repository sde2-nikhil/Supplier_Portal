import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import CatalogueViewToggle from "@/features/catalogue/components/CatalogueViewToggle";
import type { CatalogueStatus } from "@/features/catalogue/types";
import { catalogueFilters } from "@/mock/catalogue.mock";
import { type FC } from "react";

interface CatalogueToolbarProps {
  search: string;
  status: CatalogueStatus | "all";
  resultCount: number;
  view: "list" | "grid";
  onSearch: (value: string) => void;
  onStatusChange: (value: CatalogueStatus | "all") => void;
  onViewChange: (value: "list" | "grid") => void;
}

const CatalogueToolbar: FC<CatalogueToolbarProps> = ({
  search,
  status,
  resultCount,
  view,
  onSearch,
  onStatusChange,
  onViewChange,
}) => {
  return (
    <>
      <SearchFilterToolbar
        search={search}
        onSearchChange={onSearch}
        searchPlaceholder="Search item name or supplier SKU"
        searchLabel="Search catalogue by item name or supplier SKU"
        filterValue={status}
        onFilterChange={onStatusChange}
        filterOptions={catalogueFilters}
        filterLabel="Filter catalogue by status"
        resultCount={resultCount}
      />

      <div className="flex min-h-14 items-center justify-between gap-3 border-b border-border px-4 py-2">
        <span className="text-sm text-secondary-text">
          All supplier listings
        </span>
        <CatalogueViewToggle view={view} onChange={onViewChange} />
      </div>
    </>
  );
};

export default CatalogueToolbar;
