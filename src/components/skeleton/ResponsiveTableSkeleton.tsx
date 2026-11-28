import Panel from "@/components/ui/Panel";
import Skeleton from "@/components/skeleton/Skeleton";
import type { FC, ReactNode } from "react";

interface ResponsiveTableSkeletonProps {
  columnCount: number;
  rowCount?: number;
  showToolbar?: boolean;
  showViewBar?: boolean;
  withPanel?: boolean;
  actionType?: "button" | "icon" | "none";
  ariaLabel?: string;
}

const ResponsiveTableSkeleton: FC<ResponsiveTableSkeletonProps> = ({
  columnCount,
  rowCount = 3,
  showToolbar = true,
  showViewBar = false,
  withPanel = true,
  actionType = "button",
  ariaLabel = "Loading table",
}) => {
  const hasAction = actionType !== "none";

  const content: ReactNode = (
    <>
      {showToolbar && (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border p-4 lg:grid-cols-[minmax(0,420px)_12rem_1fr]">
          <Skeleton className="col-span-2 h-11 lg:col-span-1" />
          <Skeleton className="h-11 w-full max-w-48" />
          <Skeleton className="h-5 w-16 justify-self-end self-center" />
        </div>
      )}

      {showViewBar && (
        <div className="flex min-h-14 items-center justify-between border-b border-border px-4 py-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-24" />
        </div>
      )}

      <div className="responsive-data-table">
        <div className="responsive-data-table__desktop overflow-x-auto">
          <table className="w-full min-w-3xl">
            <thead className="inverted">
              <tr>
                {Array.from({ length: columnCount }, (_, index) => (
                  <th key={index} className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </th>
                ))}
                {hasAction && (
                  <th className="px-4 py-3">
                    <Skeleton className="ml-auto h-4 w-12" />
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {Array.from({ length: rowCount }, (_, row) => (
                <tr key={row}>
                  {Array.from({ length: columnCount }, (_, column) => (
                    <td key={column} className="px-4 py-4">
                      <Skeleton
                        className={column === 0 ? "h-5 w-36" : "h-5 w-20"}
                      />
                      {column === 0 && <Skeleton className="mt-2 h-4 w-48" />}
                    </td>
                  ))}
                  {hasAction && (
                    <td className="px-4 py-4">
                      <Skeleton
                        className={
                          actionType === "icon"
                            ? "ml-auto size-4"
                            : "ml-auto h-10 w-28"
                        }
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="responsive-data-table__mobile divide-y divide-border">
          {Array.from({ length: rowCount }, (_, row) => (
            <li key={row} className="px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="mt-2 h-4 w-48 max-w-full" />
                </div>
                {hasAction && (
                  <Skeleton
                    className={
                      actionType === "icon"
                        ? "mt-1 size-4 shrink-0"
                        : "h-10 w-28 shrink-0"
                    }
                  />
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                {Array.from(
                  { length: Math.max(columnCount - 1, 0) },
                  (_, index) => (
                    <div key={index}>
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="mt-2 h-4 w-24" />
                    </div>
                  ),
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  return (
    <div role="status" aria-busy="true" aria-label={ariaLabel}>
      {withPanel ? <Panel>{content}</Panel> : content}
      <span className="sr-only">Loading…</span>
    </div>
  );
};

export default ResponsiveTableSkeleton;
