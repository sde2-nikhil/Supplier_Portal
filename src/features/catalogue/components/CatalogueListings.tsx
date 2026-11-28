import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import Button from "@/components/ui/Button";
import CatalogueStatusBadge from "@/features/catalogue/components/CatalogueStatusBadge";
import ListingItem from "@/features/catalogue/components/ListingItem";
import type { CatalogueItem } from "@/features/catalogue/types";
import { formatCurrency } from "@/utils/format.utils";
import type { FC } from "react";

interface ListingsProps {
  items: CatalogueItem[];
  onEdit?: (item: CatalogueItem) => void;
}

export const CatalogueList: FC<ListingsProps> = ({ items, onEdit }) => {
  return (
    <ResponsiveDataTable
      ariaLabel="Catalogue listings"
      rows={items}
      getRowKey={(item) => item.id}
      columns={[
        {
          key: "listing",
          header: "Listing",
          render: (item) => (
            <div className="min-w-0">
              <p className="font-medium text-foreground">
                {item.name || "Unnamed listing"}
              </p>
              {item.category && (
                <p className="mt-1 text-xs text-secondary-text">
                  {item.category}
                </p>
              )}
            </div>
          ),
        },
        {
          key: "sku",
          header: "Supplier SKU",
          render: (item) => item.sku || "—",
        },
        {
          key: "price",
          header: "Unit price",
          render: (item) =>
            formatCurrency(item.unitPrice, item.currency || "USD"),
        },
        {
          key: "moq",
          header: "MOQ",
          render: (item) => item.moq ?? "—",
        },
        {
          key: "status",
          header: "Status",
          render: (item) => <CatalogueStatusBadge status={item.status} />,
        },
      ]}
      renderAction={(item) => (
        <Button
          variant="secondary"
          aria-label={`Edit ${item.name || "listing"}`}
          onClick={() => onEdit?.(item)}
        >
          Edit
        </Button>
      )}
      onAction={onEdit}
    />
  );
};

export const CatalogueGrid: FC<ListingsProps> = ({ items, onEdit }) => {
  return (
    <div
      aria-label="Catalogue listings"
      className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
    >
      {items.map((item) => (
        <ListingItem key={item.id} item={item} onEdit={onEdit} view="grid" />
      ))}
    </div>
  );
};
