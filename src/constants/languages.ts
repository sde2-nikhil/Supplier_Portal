import type { Variant } from "@/components/common/LanguageSelect";
import type { PopupSelectSearch } from "@/components/ui/PopupSelect";
import type { Country } from "@/types/country.utils.types";
import { matchCountry } from "@/utils/countries.utils";

export const WIDTH = 272;
export const MAX_HEIGHT = 340;
export const GAP = 8;
export const MARGIN = 8;

export const TRIGGER: Record<Variant, string> = {
  full: "h-10 gap-2 rounded-lg border border-border bg-input px-3 text-sm",
  compact:
    "h-10 gap-1.5 rounded-lg border border-border bg-input px-2.5 text-sm",
  icon: "size-10 justify-center rounded-lg",
};

export const SEARCH: PopupSelectSearch<Country> = {
  placeholder: "Search country or code",
  emptyText: "No countries found",
  filter: matchCountry,
};
