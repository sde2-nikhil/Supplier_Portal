import Alert from "@/components/ui/Alert";
import DatePicker from "@/components/ui/DatePicker";
import type { FilterOption } from "@/components/ui/FilterSelect";
import FilterSelect from "@/components/ui/FilterSelect";
import Panel from "@/components/ui/Panel";
import type { AccountCompany } from "@/features/account-statement/types";
import { type FC } from "react";

interface StatementFiltersProps {
  companies: readonly AccountCompany[];
  selectedCompanyId: string;
  onCompanyChange: (value: string) => void;

  fromDate: string;
  toDate: string;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;

  currencies: readonly string[];
  selectedCurrency: string;
  onCurrencyChange: (value: string) => void;
}

const StatementFilters: FC<StatementFiltersProps> = ({
  companies,
  selectedCompanyId,
  onCompanyChange,
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  currencies,
  selectedCurrency,
  onCurrencyChange,
}) => {
  const companyOptions: FilterOption<string>[] =
    companies.length > 0
      ? companies.map((company) => ({
          value: company.id,
          label: company.name || "Unnamed company",
        }))
      : [{ value: "", label: "No company accounts available" }];

  const currencyOptions: FilterOption<string>[] =
    currencies.length > 0
      ? currencies.map((currency) => ({ value: currency, label: currency }))
      : [{ value: "USD", label: "USD" }];

  const rangeError =
    fromDate && toDate && fromDate > toDate
      ? "The start date must be on or before the end date."
      : "";

  return (
    <Panel className="overflow-visible! p-4 sm:p-5">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="col-span-2 min-w-0 text-sm text-secondary-text md:col-span-1">
          <span>ARB company</span>
          <FilterSelect
            value={selectedCompanyId}
            onChange={onCompanyChange}
            options={companyOptions}
            label="ARB company"
            disabled={companies.length === 0}
            containerClassName="mt-2"
            isIcon={false}
          />
        </div>

        <DatePicker
          label="From date"
          value={fromDate}
          maxDate={toDate || undefined}
          onChange={onFromDateChange}
        />

        <DatePicker
          label="To date"
          value={toDate}
          minDate={fromDate || undefined}
          onChange={onToDateChange}
        />

        <div className="hidden min-w-0 text-sm text-secondary-text xl:block">
          <span>Account currency</span>
          <FilterSelect
            value={selectedCurrency}
            onChange={onCurrencyChange}
            options={currencyOptions}
            label="Account currency"
            disabled={currencies.length === 0}
            containerClassName="mt-2"
            isIcon={false}
          />
        </div>
      </div>

      {rangeError && <Alert className="mt-4">{rangeError}</Alert>}
    </Panel>
  );
};

export default StatementFilters;
