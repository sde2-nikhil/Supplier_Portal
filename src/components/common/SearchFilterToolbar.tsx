import type { FilterOption } from "@/components/ui/FilterSelect";
import FilterSelect from "@/components/ui/FilterSelect";
import SearchField from "@/components/ui/SearchField";
import { cn } from "@/utils/cn";
import {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

interface SearchFilterToolbarProps<T extends string> {
  density?: "default" | "compact";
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
  extraFilters?: ReactNode;
  maxInlineFilters?: number;
}

const flattenFilters = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap((child) =>
    isValidElement(child) && child.type === Fragment
      ? flattenFilters(
          (child as ReactElement<{ children?: ReactNode }>).props.children,
        )
      : [child],
  );

const SearchFilterToolbar = <T extends string>({
  density = "default",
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
  extraFilters,
  maxInlineFilters = 2,
}: SearchFilterToolbarProps<T>) => {
  const extras = flattenFilters(extraFilters);
  const totalFilters = 1 + extras.length;
  const inlineExtras = totalFilters <= maxInlineFilters;
  const showInlineExtras = inlineExtras && extras.length > 0;
  const hasSecondRow = extras.length > 0 && !inlineExtras;
  const isCompact = density === "compact";

  return (
    <>
      <div
        className={cn(
          "flex flex-wrap items-center",
          !hasSecondRow && "border-b border-border",
          isCompact ? "gap-2 p-3" : "gap-3 p-4",
        )}
      >
        <SearchField
          value={search}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          onSubmit={onSeacrhSubmit}
          aria-label={searchLabel}
          className="w-full lg:w-auto lg:max-w-105 lg:flex-1"
        />

        <div
          className={cn(
            "flex gap-2 sm:w-auto sm:flex-none",
            showInlineExtras ? "w-full" : "min-w-0 flex-1",
          )}
        >
          <FilterSelect
            value={filterValue}
            onChange={onFilterChange}
            options={filterOptions}
            label={filterLabel}
            containerClassName="min-w-0 flex-1 sm:w-48 sm:flex-none"
          />

          {showInlineExtras &&
            extras.map((filter, index) => (
              <div key={index} className="min-w-0 flex-1 sm:w-48 sm:flex-none">
                {filter}
              </div>
            ))}
        </div>

        <span
          className="ml-auto shrink-0 self-center whitespace-nowrap text-right text-sm text-secondary-text"
          aria-live="polite"
          aria-atomic="true"
        >
          {resultLabel(resultCount)}
        </span>
      </div>

      {hasSecondRow && (
        <div
          className={cn(
            "grid items-end border-b border-border sm:grid-cols-2 lg:grid-cols-3",
            isCompact ? "gap-2 px-3 pb-3 pt-0.5" : "gap-3 px-4 pb-4 pt-3",
          )}
        >
          {extras}
        </div>
      )}
    </>
    // <>
    //   <div
    //     className={cn(
    //       "grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,420px)_12rem_1fr] lg:items-center",
    //       !extraFilters && "border-b border-border",
    //       density === "compact" ? "gap-2 p-3" : "gap-3 p-4",
    //     )}
    //   >
    //     <SearchField
    //       value={search}
    //       onChange={onSearchChange}
    //       placeholder={searchPlaceholder}
    //       onSubmit={onSeacrhSubmit}
    //       aria-label={searchLabel}
    //       className="col-span-2 lg:col-span-1"
    //     />

    //     <FilterSelect
    //       value={filterValue}
    //       onChange={onFilterChange}
    //       options={filterOptions}
    //       label={filterLabel}
    //       containerClassName="w-full max-w-48 lg:w-48"
    //     />

    //     <span
    //       className="self-center whitespace-nowrap text-right text-sm text-secondary-text"
    //       aria-live="polite"
    //       aria-atomic="true"
    //     >
    //       {resultLabel(resultCount)}
    //     </span>
    //   </div>
    //   {extraFilters && (
    //     <div
    //       className={cn(
    //         "grid items-end border-b border-border sm:grid-cols-2 lg:grid-cols-3",
    //         density === "compact"
    //           ? "gap-2 px-3 pb-3 pt-0.5"
    //           : "gap-3 px-4 pb-4 pt-3",
    //       )}
    //     >
    //       {extraFilters}
    //     </div>
    //   )}
    // </>
  );
};

export default SearchFilterToolbar;
