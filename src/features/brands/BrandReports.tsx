import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import SearchFilterToolbar from "@/components/common/SearchFilterToolbar";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DatePicker from "@/components/ui/DatePicker";
import type { FilterOption } from "@/components/ui/FilterSelect";
import FilterSelect from "@/components/ui/FilterSelect";
import { CubeIcon, DocumentIcon, DownloadIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { brandService } from "@/features/brands/brand.service";
import { ERROR_MESSAGE, STATUS_OPTIONS } from "@/features/brands/constants";
import type { BrandRegistration, ReportStatus } from "@/features/brands/types";
import {
  downloadCsv,
  normalize,
  statusLabel,
  statusTone,
} from "@/features/brands/utils";
import type { CatalogueItem } from "@/features/catalogue/types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";

const registrationColumns: readonly [
  ResponsiveColumn<BrandRegistration>,
  ...ResponsiveColumn<BrandRegistration>[],
] = [
  {
    key: "brand",
    header: "Brand",
    render: (registration) => (
      <div className="min-w-0">
        <p className="font-medium text-foreground">{registration.brandName}</p>
        <p className="mt-1 text-xs text-secondary-text">{registration.id}</p>
      </div>
    ),
  },
  {
    key: "owner",
    header: "Owner",
    render: (registration) => registration.ownerName || "—",
  },
  {
    key: "categories",
    header: "Categories",
    render: (registration) =>
      registration.categories.length > 0
        ? registration.categories.join(", ")
        : "—",
  },
  {
    key: "submitted",
    header: "Submitted",
    render: (registration) => formatDate(registration.submittedAt),
  },
  {
    key: "status",
    header: "Approval status",
    render: (registration) => {
      const status = String(registration.status);
      return (
        <Badge tone={statusTone(status)} dot>
          {statusLabel(status)}
        </Badge>
      );
    },
  },
];

const productColumns: readonly [
  ResponsiveColumn<CatalogueItem>,
  ...ResponsiveColumn<CatalogueItem>[],
] = [
  {
    key: "product",
    header: "Product",
    render: (item) => (
      <div>
        <p className="font-medium text-foreground">{item.name}</p>
        <p className="mt-1 text-xs text-secondary-text">
          {item.sku || "No SKU"}
        </p>
      </div>
    ),
  },
  {
    key: "brand",
    header: "Brand",
    render: (item) => item.brand || "—",
  },
  {
    key: "category",
    header: "Category",
    render: (item) => item.category || "—",
  },
  {
    key: "listing-status",
    header: "Listing status",
    render: (item) => (
      <Badge tone={item.status === "approved" ? "success" : "info"} dot>
        {statusLabel(item.status)}
      </Badge>
    ),
  },
  {
    key: "unit-price",
    header: "Unit price",
    render: (item) =>
      item.unitPrice == null
        ? "—"
        : formatCurrency(item.unitPrice, item.currency || "USD"),
  },
];

const BrandReports: FC = () => {
  const { state, retry } = useAsyncData(
    brandService.loadReportData,
    ERROR_MESSAGE,
  );
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ReportStatus>("all");
  const [category, setCategory] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [exportError, setExportError] = useState("");
  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const registrations = useMemo(
    () => (state.status === "success" ? state.data.registrations : []),
    [state],
  );

  const catalogue = useMemo(
    () => (state.status === "success" ? state.data.catalogue : []),
    [state],
  );

  const categoryOptions = useMemo(() => {
    const categories = new Set<string>();
    registrations.forEach((registration) =>
      registration.categories.forEach((value) => categories.add(value)),
    );
    catalogue.forEach((item) => {
      if (item.category?.trim()) categories.add(item.category.trim());
    });

    return [
      { value: "all", label: "All categories" },
      ...Array.from(categories)
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value, label: value })),
    ] satisfies FilterOption<string>[];
  }, [registrations, catalogue]);

  const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((registration) => {
      const searchable = [
        registration.brandName,
        registration.ownerName,
        registration.id,
        ...registration.categories,
      ]
        .map(normalize)
        .join(" ");

      const registrationStatus = String(registration.status);
      const submittedDate = registration.submittedAt.slice(0, 10);

      return (
        (!debouncedSearch || searchable.includes(debouncedSearch)) &&
        (status === "all" || registrationStatus === status) &&
        (category === "all" || registration.categories.includes(category)) &&
        (!fromDate || submittedDate >= fromDate) &&
        (!toDate || submittedDate <= toDate)
      );
    });
  }, [registrations, debouncedSearch, status, category, fromDate, toDate]);

  const filteredProducts = useMemo(() => {
    const registeredNames = new Set(
      registrations.map((registration) => normalize(registration.brandName)),
    );

    return catalogue.filter((item) => {
      const itemBrand = item.brand?.trim() ?? "";
      const searchable = [
        item.name,
        item.sku ?? "",
        itemBrand,
        item.category ?? "",
      ]
        .map(normalize)
        .join(" ");

      return (
        Boolean(itemBrand) &&
        registeredNames.has(normalize(itemBrand)) &&
        (!debouncedSearch || searchable.includes(debouncedSearch)) &&
        (category === "all" || item.category === category)
      );
    });
  }, [catalogue, registrations, debouncedSearch, category]);

  const statusCounts = useMemo(() => {
    const counts = {
      total: registrations.length,
      under_review: 0,
      approved: 0,
      changes_requested: 0,
      rejected: 0,
    };

    registrations.forEach((registration) => {
      const value = String(registration.status);
      if (value in counts && value !== "total") {
        counts[value as keyof Omit<typeof counts, "total">] += 1;
      }
    });

    return counts;
  }, [registrations]);

  const handleExport = () => {
    setExportError("");
    try {
      downloadCsv([
        ["Registration and product report"],
        [],
        ["Brand registrations"],
        [
          "Brand",
          "Registration ID",
          "Owner",
          "Categories",
          "Submitted",
          "Status",
        ],
        ...filteredRegistrations.map((registration) => [
          registration.brandName,
          registration.id,
          registration.ownerName,
          registration.categories.join("; "),
          registration.submittedAt,
          String(registration.status),
        ]),
        [],
        ["Catalogue products linked to registered brands"],
        [
          "Product",
          "SKU",
          "Brand",
          "Category",
          "Listing status",
          "Unit price",
          "Currency",
        ],
        ...filteredProducts.map((item) => [
          item.name,
          item.sku,
          item.brand,
          item.category,
          item.status,
          item.unitPrice,
          item.currency,
        ]),
      ]);
    } catch (caught) {
      setExportError(
        caught instanceof Error
          ? caught.message
          : "The report could not be exported.",
      );
    }
  };

  return (
    <div className={`mx-auto space-y-4 ${PAGE_MAX_WIDTH}`}>
      <title>Brand Reports · Supplier Portal</title>

      <PageHeader
        eyebrow="Brands"
        title="Brand Reports"
        description="Review registration approvals and catalogue products linked to your brands."
        actions={
          <Button
            variant="secondary"
            onClick={handleExport}
            disabled={state.status !== "success"}
          >
            <DownloadIcon className="size-4" />
            Export CSV
          </Button>
        }
      />

      {state.status === "loading" && (
        <Panel className="p-6 text-sm text-secondary-text" role="status">
          Loading brand reports…
        </Panel>
      )}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          {exportError && (
            <p role="alert" className="text-sm text-danger">
              {exportError}
            </p>
          )}

          <section
            aria-label="Brand registration statistics"
            className="grid grid-cols-2 gap-2 lg:grid-cols-4"
          >
            {[
              ["Registrations", statusCounts.total],
              ["Under review", statusCounts.under_review],
              ["Approved", statusCounts.approved],
              [
                "Changes requested / rejected",
                statusCounts.changes_requested + statusCounts.rejected,
              ],
            ].map(([label, count]) => (
              <Panel
                key={label}
                className="flex min-h-14 items-center justify-between gap-2 px-3 py-2"
              >
                <p className="line-clamp-2 min-w-0 text-xs leading-tight text-secondary-text sm:text-sm">
                  {label}
                </p>
                <p className="shrink-0 text-xl font-semibold tabular-nums text-foreground">
                  {count}
                </p>
              </Panel>
            ))}
          </section>

          <Panel className="overflow-visible!">
            <SearchFilterToolbar
              density="compact"
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search brand or owner"
              searchLabel="Search brand reports by brand, owner, category, or registration ID"
              filterValue={status}
              onFilterChange={setStatus}
              filterOptions={STATUS_OPTIONS}
              filterLabel="Filter registrations by approval status"
              resultCount={filteredRegistrations.length}
              extraFilters={
                <>
                  <div className="col-span-2 min-w-0 lg:col-span-1">
                    <p className="mb-2 block text-sm text-foreground">
                      Product category
                    </p>
                    <FilterSelect
                      value={category}
                      onChange={setCategory}
                      options={categoryOptions}
                      label="Filter by product category"
                      isIcon={false}
                      containerClassName="w-full"
                    />
                  </div>

                  <DatePicker
                    label="Submitted from"
                    value={fromDate}
                    onChange={setFromDate}
                    maxDate={toDate || undefined}
                    containerClassName="min-w-0"
                  />

                  <DatePicker
                    label="Submitted to"
                    value={toDate}
                    onChange={setToDate}
                    minDate={fromDate || undefined}
                    containerClassName="min-w-0"
                  />
                </>
              }
            />

            {invalidDateRange && (
              <p role="alert" className="p-4 text-sm text-danger">
                The start date must be on or before the end date.
              </p>
            )}

            {!invalidDateRange && filteredRegistrations.length === 0 ? (
              <EmptyState
                icon={DocumentIcon}
                title={
                  registrations.length === 0
                    ? "No brand registrations yet"
                    : "No registrations match these filters"
                }
                description="Brand approval statistics will appear here when registrations are available."
                action={
                  registrations.length > 0
                    ? {
                        label: "Clear filters",
                        onClick: () => {
                          setSearch("");
                          setStatus("all");
                          setCategory("all");
                          setFromDate("");
                          setToDate("");
                        },
                      }
                    : undefined
                }
              />
            ) : !invalidDateRange ? (
              <ResponsiveDataTable
                density="compact"
                ariaLabel="Brand registration approval report"
                rows={filteredRegistrations}
                columns={registrationColumns}
                getRowKey={(registration) => registration.id}
              />
            ) : null}
          </Panel>

          <Panel className="overflow-visible!">
            <div className="border-b border-border p-4 sm:p-5">
              <h2 className="font-semibold text-foreground">
                Product-wise brand report
              </h2>
              <p className="mt-1 text-sm text-secondary-text">
                Products are included only when their catalogue entry identifies
                a registered brand.
              </p>
            </div>

            {filteredProducts.length === 0 ? (
              <EmptyState
                icon={CubeIcon}
                title="No linked products available"
                description="The current catalogue data does not link products to registered brands."
              />
            ) : (
              <ResponsiveDataTable
                ariaLabel="Products grouped by registered brand"
                rows={filteredProducts}
                columns={productColumns}
                getRowKey={(item) => item.id}
              />
            )}
          </Panel>

          <Panel className="p-4 sm:p-5">
            <h2 className="font-semibold text-foreground">Sales analytics</h2>
            <p className="mt-1 text-sm text-secondary-text">
              Sales metrics are unavailable: the current purchase-order data
              does not associate sales or order values with brands. No sales
              totals are estimated from catalogue prices.
            </p>
          </Panel>
        </>
      )}
    </div>
  );
};

export default BrandReports;
