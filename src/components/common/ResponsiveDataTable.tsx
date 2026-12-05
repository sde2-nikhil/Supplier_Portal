import Pagination from "@/components/common/Pagination";
import { cn } from "@/utils/cn";
import { useEffect, useState, type Key, type ReactNode } from "react";
import { Link, type To } from "react-router-dom";

export interface ResponsiveColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  cellClassName?: string;
}

type ColumnSet<T> = readonly [ResponsiveColumn<T>, ...ResponsiveColumn<T>[]];

interface ResponsiveDataTableProps<T> {
  density?: "default" | "compact";
  ariaLabel: string;
  rows: readonly T[];
  columns: ColumnSet<T>;
  getRowKey: (row: T) => Key;
  renderAction?: (row: T) => ReactNode;
  tableClassName?: string;
  onAction?: (row: T) => void;
  primaryLinkTo?: (row: T) => To | null | undefined;
  linkViewTransition?: boolean;
  showPagination?: boolean;
  initialPageSize?: number;
  pageSizeOptions?: readonly number[];
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

const isPositiveInteger = (value: number) =>
  Number.isSafeInteger(value) && value > 0;

const ResponsiveDataTable = <T,>({
  density = "default",
  ariaLabel,
  rows,
  columns,
  getRowKey,
  renderAction,
  tableClassName,
  onAction,
  primaryLinkTo,
  linkViewTransition = false,
  showPagination = true,
  initialPageSize = 10,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
}: ResponsiveDataTableProps<T>) => {
  const [primaryColumn, ...detailColumns] = columns;

  const [pageSize, setPageSize] = useState(
    isPositiveInteger(initialPageSize) ? initialPageSize : 10,
  );
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const safePageSizeOptions = Array.from(
    new Set([pageSize, ...pageSizeOptions.filter(isPositiveInteger)]),
  ).sort((a, b) => a - b);

  const paginatedRows = showPagination
    ? rows.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize)
    : rows;

  const renderPrimaryColumn = (row: T) => {
    const content = primaryColumn.render(row);
    const destination = primaryLinkTo?.(row);

    if (destination != null) {
      return (
        <Link
          to={destination}
          viewTransition={linkViewTransition}
          className="block min-w-0 text-foreground underline-offset-2 hover:underline focus-visible:underline"
        >
          {content}
        </Link>
      );
    }

    if (onAction) {
      return (
        <button
          type="button"
          onClick={() => onAction(row)}
          className="block min-w-0 text-left text-foreground underline-offset-2 hover:underline focus-visible:underline"
        >
          {content}
        </button>
      );
    }

    return content;
  };

  const handlePageSizeChange = (nextPageSize: number) => {
    if (!safePageSizeOptions.includes(nextPageSize)) return;

    setPageSize(nextPageSize);
    setCurrentPage(1);
  };

  return (
    <div className="responsive-data-table">
      <div className="responsive-data-table__desktop overflow-x-auto">
        <div
          className={cn(
            "hidden overflow-x-auto md:block",
            !showPagination && "rounded-b-xl",
          )}
        >
          <table
            aria-label={ariaLabel}
            className={cn("w-full min-w-3xl text-sm", tableClassName)}
          >
            <thead className="inverted text-left text-xs font-medium text-foreground">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={cn(
                      "px-3",
                      density === "compact" ? "py-2" : "py-4",
                      column.cellClassName,
                    )}
                  >
                    {column.header}
                  </th>
                ))}
                {renderAction && (
                  <th
                    scope="col"
                    className={cn(
                      "px-3 text-right",
                      density === "compact" ? "py-2" : "py-4",
                    )}
                  >
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {paginatedRows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  className="transition-colors hover-invert"
                >
                  {columns.map((column, index) => (
                    <td
                      key={column.key}
                      className={cn("px-4 py-4", column.cellClassName)}
                    >
                      {index === 0
                        ? renderPrimaryColumn(row)
                        : column.render(row)}
                    </td>
                  ))}
                  {renderAction && (
                    <td className="px-4 py-4 text-right">
                      {renderAction(row)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul
        className="responsive-data-table__mobile divide-y divide-border"
        aria-label={ariaLabel}
      >
        {paginatedRows.map((row) => (
          <li
            key={getRowKey(row)}
            className={cn("px-3", density === "compact" ? "py-2" : "py-4")}
          >
            <div className="flex min-w-0 items-start justify-between gap-3">
              <div className="min-w-0 flex-1">{renderPrimaryColumn(row)}</div>

              {renderAction && (
                <div className="shrink-0">{renderAction(row)}</div>
              )}
            </div>

            {detailColumns.length > 0 && (
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                {detailColumns.map((column) => (
                  <div key={column.key} className="min-w-0">
                    <dt className="text-xs text-secondary-text">
                      {column.header}
                    </dt>
                    <dd className="mt-1 wrap-break-word text-foreground">
                      {column.render(row)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>

      {showPagination && (
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          pageSizeOptions={safePageSizeOptions}
          totalItems={rows.length}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
    </div>
  );
};

export default ResponsiveDataTable;
