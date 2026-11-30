import type { ModalSize } from "@/components/modal/types";

export const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-2xl",
  lg: "sm:max-w-3xl",
  xl: "sm:max-w-5xl",
};

export const STACK = "flex flex-col gap-3";
export const RS_GRID =
  "grid min-w-0 grid-cols-1 gap-3 border-0 p-0 sm:grid-cols-2";
export const LABEL = "mb-1.5 block text-sm font-medium text-foreground";
export const HELP = "-mt-1 text-sm text-secondary-text";
export const BUS_GRID = "grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2";

export const COLUMNS_GRID = {
  1: { base: "grid-cols-1", sm: "sm:grid-cols-1", span: "col-span-1" },
  2: { base: "grid-cols-2", sm: "sm:grid-cols-2", span: "col-span-2" },
  3: {
    base: "grid-cols-2",
    sm: "sm:grid-cols-3",
    span: "col-span-2 sm:col-span-3",
  },
} as const;

export const STACKED_GRID = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
} as const;

export const SPAN_STACKED_GRID = {
  1: "col-span-1",
  2: "sm:col-span-2",
  3: "sm:col-span-3",
} as const;

export const DENSITY_GRID = {
  compact: "gap-x-4 gap-y-1",
  default: "gap-x-4 gap-y-3",
} as const;
