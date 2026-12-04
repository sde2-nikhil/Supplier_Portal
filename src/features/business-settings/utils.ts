import { SETTINGS_TABS } from "@/features/business-settings/constants";
import type { SettingsTab } from "@/features/business-settings/types";
import { cn } from "@/utils/cn";

export const isSettingsTab = (value: string | null): value is SettingsTab =>
  SETTINGS_TABS.some((tab) => tab.value === value);

export const filterClass = (active: boolean) =>
  cn(
    "h-9 max-w-full truncate rounded-full border px-4 text-sm transition-colors",
    active
      ? "inverted border-primary font-semibold"
      : "border-border text-secondary-text hover-invert",
  );
