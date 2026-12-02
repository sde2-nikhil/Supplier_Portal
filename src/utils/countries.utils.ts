import { RAW_COUNTRIES, TZ_TO_ISO } from "@/constants/countries";
import type { Country } from "@/types/country.utils.types";

export const DEFAULT_COUNTRY_ISO = "IN";

export const COUNTRIES: readonly Country[] = RAW_COUNTRIES.split("\n")
  .map((line) => line.trim())
  .filter(Boolean)
  .map((line) => {
    const [iso, name, dial] = line.split("|");
    return { iso, name, dial };
  });

const byIso = new Map(COUNTRIES.map((c) => [c.iso, c]));

export const getCountry = (iso: string): Country =>
  byIso.get(iso) ?? byIso.get(DEFAULT_COUNTRY_ISO)!;

export const detectCountryIso = (): string => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const fromTz = TZ_TO_ISO[tz];

    if (fromTz && byIso.has(fromTz)) return fromTz;

    for (const lang of navigator.languages ?? [navigator.language]) {
      const region = lang.split("-")[1]?.toUpperCase();

      if (region && byIso.has(region)) return region;
    }
  } catch {}

  return DEFAULT_COUNTRY_ISO;
};

export const matchCountry = (country: Country, query: string) => {
  const q = query.replace(/^\+/, "");
  return (
    country.name.toLowerCase().includes(q) ||
    country.dial.startsWith(q) ||
    country.iso.toLowerCase() === q
  );
};
