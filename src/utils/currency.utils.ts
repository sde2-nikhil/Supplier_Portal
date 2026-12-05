import type {
  CurrencyCode,
  CurrencyOption,
} from "@/types/currency.utils.types";

export const CURRENCIES: readonly {
  value: CurrencyCode;
  label: string;
  name: string;
  symbol: string;
}[] = [
  {
    value: "INR",
    label: "INR · Indian Rupee",
    name: "Indian Rupee",
    symbol: "₹",
  },
  { value: "USD", label: "USD · US Dollar", name: "US Dollar", symbol: "$" },
  { value: "EUR", label: "EUR · Euro", name: "Euro", symbol: "€" },
];

export const isCurrencyCode = (value: unknown): value is CurrencyCode =>
  typeof value === "string" &&
  CURRENCIES.some((currency) => currency.value === value);

export const getCurrencyMeta = (code: string | null | undefined) =>
  CURRENCIES.find((currency) => currency.value === code);

export const getCurrencySymbol = (code: string | null | undefined): string =>
  getCurrencyMeta(code)?.symbol ?? code ?? "";

export const formatCurrencyName = (code: string | null | undefined): string => {
  const meta = getCurrencyMeta(code);
  return meta ? `${meta.symbol} ${meta.name} (${meta.value})` : (code ?? "—");
};

export const CURRENCY_OPTIONS: readonly CurrencyOption[] = CURRENCIES.map(
  (currency) => ({
    value: currency.value,
    code: currency.value,
    name: currency.name,
    symbol: currency.symbol,
    label: `${currency.name} (${currency.symbol})`,
  }),
);

export const CURRENCY_FILTER_OPTIONS: readonly CurrencyOption[] = [
  {
    value: "all",
    code: "ALL",
    name: "All currencies",
    symbol: "¤",
    label: "All currencies",
  },
  ...CURRENCY_OPTIONS,
];

export const getAvailableCurrencyOptions = (
  codes: readonly string[],
): readonly CurrencyOption[] => {
  const present = new Set(codes);
  return CURRENCY_FILTER_OPTIONS.filter(
    (option) => option.value === "all" || present.has(option.value),
  );
};
