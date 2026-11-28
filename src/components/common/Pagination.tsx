import type { FilterOption } from "@/components/ui/FilterSelect";
import FilterSelect from "@/components/ui/FilterSelect";
import { ChevronRightIcon } from "@/components/ui/icons";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  pageSizeOptions: readonly number[];
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

type PageItem = number | "ellipsis";

const isPositiveInteger = (value: number) =>
  Number.isSafeInteger(value) && value > 0;

const getPageItems = (currentPage: number, totalPages: number): PageItem[] => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: PageItem[] = [1];

  if (currentPage > 3) pages.push("ellipsis");

  for (
    let page = Math.max(2, currentPage - 1);
    page <= Math.min(totalPages - 1, currentPage + 1);
    page += 1
  ) {
    pages.push(page);
  }

  if (currentPage < totalPages - 2) pages.push("ellipsis");

  pages.push(totalPages);
  return pages;
};

const Pagination = ({
  currentPage,
  totalPages,
  pageSize,
  pageSizeOptions,
  totalItems,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) => {
  const itemCount =
    Number.isFinite(totalItems) && totalItems > 0 ? Math.floor(totalItems) : 0;

  if (itemCount === 0) return null;

  const pageCount =
    Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 1;
  const page = Math.min(
    pageCount,
    Math.max(1, Number.isFinite(currentPage) ? Math.floor(currentPage) : 1),
  );
  const safePageSize = isPositiveInteger(pageSize) ? pageSize : 10;

  const safePageSizeOptions = Array.from(
    new Set([safePageSize, ...pageSizeOptions.filter(isPositiveInteger)]),
  ).sort((a, b) => a - b);

  const pageSizeFilterOptions: FilterOption<string>[] = safePageSizeOptions.map(
    (size) => ({
      value: String(size),
      label: `${size} / page`,
    }),
  );

  const firstItem = (page - 1) * safePageSize + 1;
  const lastItem = Math.min(page * safePageSize, itemCount);
  const pageItems = getPageItems(page, pageCount);
  const numberFormat = new Intl.NumberFormat();

  const changePage = (nextPage: number) => {
    onPageChange(Math.min(pageCount, Math.max(1, nextPage)));
  };

  return (
    <nav
      aria-label="Table pagination"
      className="flex flex-col items-center gap-3 border-t border-border px-4 py-3 sm:flex-row sm:justify-between"
    >
      <div className="flex w-full items-center justify-center gap-3 sm:w-auto sm:justify-start">
        <p
          aria-live="polite"
          aria-atomic="true"
          className="whitespace-nowrap text-xs font-medium text-secondary-text sm:text-sm"
        >
          Showing {numberFormat.format(firstItem)}–
          {numberFormat.format(lastItem)} of {numberFormat.format(itemCount)}{" "}
          items
        </p>

        <FilterSelect
          value={String(safePageSize)}
          onChange={(value) => {
            const nextPageSize = Number(value);
            if (
              isPositiveInteger(nextPageSize) &&
              safePageSizeOptions.includes(nextPageSize)
            ) {
              onPageSizeChange(nextPageSize);
            }
          }}
          options={pageSizeFilterOptions}
          label="Rows per page"
          isIcon={false}
          density="compact"
          containerClassName="w-28 shrink-0"
        />
      </div>

      <div className="flex items-center justify-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => changePage(page - 1)}
          className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-surface text-foreground hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronRightIcon className="size-4 rotate-180" />
        </button>

        <span className="inline-flex size-8 items-center justify-center rounded-md border border-primary bg-primary text-sm font-semibold text-primary-foreground sm:hidden">
          {page}
        </span>

        <div className="hidden items-center gap-1 sm:flex">
          {pageItems.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="px-1 text-secondary-text"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined}
                onClick={() => changePage(item)}
                className={
                  item === page
                    ? "inline-flex size-8 items-center justify-center rounded-md border border-primary bg-primary text-sm font-semibold text-primary-foreground"
                    : "inline-flex size-8 items-center justify-center rounded-md border border-border bg-surface text-sm text-foreground hover:bg-hover"
                }
              >
                {item}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => changePage(page + 1)}
          className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-surface text-foreground hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
