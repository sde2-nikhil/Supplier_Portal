import type { FilterOption } from "@/components/ui/FilterSelect";
import FilterSelect from "@/components/ui/FilterSelect";
import SearchField from "@/components/ui/SearchField";

interface SearchFilterToolbarProps<T extends string> {
  search: string;
  onSearchChange: (value: string) => void;
  onSeacrhSubmit?: (value: string) => void;
  searchPlaceholder: string;
  searchLabel: string;
  filterValue: T;
  onFilterChange: (value: T) => void;
  filterOptions: readonly FilterOption<T>[];
  filterLabel: string;
  resultCount: number;
  resultLabel?: (count: number) => string;
}

const SearchFilterToolbar = <T extends string>({
  search,
  onSearchChange,
  onSeacrhSubmit,
  searchPlaceholder,
  searchLabel,
  filterValue,
  onFilterChange,
  filterOptions,
  filterLabel,
  resultCount,
  resultLabel = (count) => `${count} ${count === 1 ? "record" : "records"}`,
}: SearchFilterToolbarProps<T>) => {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border p-4 lg:grid-cols-[minmax(0,420px)_12rem_1fr] lg:items-center">
      <SearchField
        value={search}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
        onSubmit={onSeacrhSubmit}
        aria-label={searchLabel}
        className="col-span-2 lg:col-span-1"
      />

      <FilterSelect
        value={filterValue}
        onChange={onFilterChange}
        options={filterOptions}
        label={filterLabel}
        containerClassName="w-full max-w-48 lg:w-48"
      />

      <span
        className="self-center whitespace-nowrap text-right text-sm text-secondary-text"
        aria-live="polite"
        aria-atomic="true"
      >
        {resultLabel(resultCount)}
      </span>
    </div>
  );
};

export default SearchFilterToolbar;
