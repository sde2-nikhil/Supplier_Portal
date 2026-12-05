export type CurrencyCode = "INR" | "USD" | "EUR";

export type CurrencyFilter = "all" | CurrencyCode;

export interface CurrencyOption {
  value: CurrencyFilter;
  code: string;
  name: string;
  symbol: string;
  label: string;
}
