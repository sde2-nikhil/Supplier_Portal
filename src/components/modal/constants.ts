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
export const BUS_GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2";
