import DetailField from "@/components/common/DetailField";
import {
  COLUMNS_GRID,
  DENSITY_GRID,
  SPAN_STACKED_GRID,
  STACKED_GRID,
} from "@/components/modal/constants";
import type { ModalDetailGridItem } from "@/components/modal/types";
import { cn } from "@/utils/cn";
import type { FC } from "react";

interface ModalDetailGridProps {
  items: readonly ModalDetailGridItem[];
  columns?: 1 | 2 | 3;
  stackOnMobile?: boolean;
  density?: "compact" | "default";
  className?: string;
}

const ModalDetailGrid: FC<ModalDetailGridProps> = ({
  items,
  columns = 2,
  stackOnMobile = false,
  density = "compact",
  className,
}) => {
  const layout = stackOnMobile
    ? STACKED_GRID[columns]
    : cn(COLUMNS_GRID[columns].base, COLUMNS_GRID[columns].sm);
  const span = stackOnMobile
    ? SPAN_STACKED_GRID[columns]
    : COLUMNS_GRID[columns].span;

  return (
    <dl className={cn("grid", layout, DENSITY_GRID[density], className)}>
      {items
        .filter((item) => !item.hidden)
        .map((item) => (
          <DetailField
            key={item.label}
            label={item.label}
            value={item.value}
            className={cn(item.fullWidth && span, item.className)}
          />
        ))}
    </dl>
  );
};

export default ModalDetailGrid;
