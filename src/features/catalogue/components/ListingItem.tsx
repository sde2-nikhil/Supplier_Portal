import Button from "@/components/ui/Button";
import { CubeIcon } from "@/components/ui/icons";
import CatalogueStatusBadge from "@/features/catalogue/components/CatalogueStatusBadge";
import type { CatalogueItem } from "@/features/catalogue/types";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/format.utils";
import { type FC } from "react";

interface ListingItemProps {
  item: CatalogueItem;
  view: "list" | "grid";
  onEdit?: (item: CatalogueItem) => void;
}

const ListingItem: FC<ListingItemProps> = ({ item, onEdit, view }) => {
  return (
    <article
      className={
        view === "list"
          ? "grid min-w-0 grid-cols-2 gap-x-4 gap-y-4 border-b border-border p-4 transition-colors hover-invert last:border-b-0 lg:grid-cols-[minmax(0,2fr)_minmax(9rem,1fr)_minmax(7rem,.7fr)_minmax(5rem,.5fr)_minmax(9rem,1fr)_auto] lg:items-center"
          : "min-w-0 rounded-xl border border-border bg-surface p-4"
      }
    >
      {view === "grid" && (
        <div className="mb-4 flex min-h-32 flex-col items-center justify-center gap-2 rounded-lg border border-border bg-background text-center text-xs text-secondary-text">
          <CubeIcon className="size-10 text-muted-text" />
          <span>{item.category || "Product listing"}</span>
        </div>
      )}

      <div
        className={
          view === "list"
            ? "col-span-2 flex min-w-0 items-start justify-between gap-3 lg:col-span-1"
            : "flex min-w-0 items-start justify-between gap-3"
        }
      >
        <div className="min-w-0">
          <h3 className="wrap-break-word font-semibold text-foreground">
            {item.name || "Unnamed listing"}
          </h3>
          {item.category && (
            <p className="mt-1 wrap-break-word text-sm text-secondary-text">
              {item.category}
            </p>
          )}
        </div>

        <Button
          variant="secondary"
          size="md"
          className={cn("shrink-0", view === "list" && "lg:hidden")}
          aria-label={`Edit ${item.name || "listing"}`}
          onClick={() => onEdit?.(item)}
        >
          Edit
        </Button>
      </div>

      {view === "list" && (
        <>
          <div className="min-w-0 text-sm">
            <span className="mb-1 block text-xs text-secondary-text lg:hidden">
              Supplier SKU
            </span>
            <span className="break-all">{item.sku || "—"}</span>
          </div>

          <div className="text-sm">
            <span className="mb-1 block text-xs text-secondary-text lg:hidden">
              Unit price
            </span>
            {formatCurrency(item.unitPrice, item.currency || "USD")}
          </div>

          <div className="text-sm">
            <span className="mb-1 block text-xs text-secondary-text lg:hidden">
              MOQ
            </span>
            {item.moq ?? "—"}
          </div>

          <div>
            <span className="mb-1 block text-xs text-secondary-text lg:hidden">
              Status
            </span>
            <CatalogueStatusBadge status={item.status} />
          </div>

          <div className="hidden lg:flex lg:justify-self-end">
            <Button
              variant="secondary"
              size="md"
              className="shrink-0"
              aria-label={`Edit ${item.name || "listing"}`}
              onClick={() => onEdit?.(item)}
            >
              Edit
            </Button>
          </div>
        </>
      )}

      {view === "grid" && (
        <>
          <div className="mt-3">
            <CatalogueStatusBadge status={item.status} />
          </div>

          <p className="mt-2 break-all text-sm text-secondary-text">
            {item.sku || "—"}
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 text-sm">
            <strong>
              {formatCurrency(item.unitPrice, item.currency || "USD")}
            </strong>
            <span className="text-secondary-text">MOQ {item.moq ?? "—"}</span>
          </div>
        </>
      )}
    </article>
  );
};

export default ListingItem;
