import PageNotice from "@/components/common/PageNotice";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { PlusIcon, ShieldIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { brandService } from "@/features/brands/brand.service";
import {
  ALL_BRANDS,
  DEMO_BRANDS,
  STATUS_BADGE,
} from "@/features/business-settings/constants";
import type { BrandCategoryGroup } from "@/features/business-settings/types";
import { filterClass } from "@/features/business-settings/utils";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { formatDate } from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";

interface CategoriesSectionProps {
  onRequestBrand: () => void;
  accessDenied?: boolean;
}

const CategoriesSection: FC<CategoriesSectionProps> = ({
  onRequestBrand,
  accessDenied = false,
}) => {
  const {
    supplierKey,
    requests,
    approvedRequests,
    pendingRequest,
    latestRequest,
    isApproved,
    demoApproved,
    hasAccess,
  } = useBrandAccess();
  const [selectedBrand, setSelectedBrand] = useState<string>(ALL_BRANDS);
  const [demoError, setDemoError] = useState("");

  const brands = useMemo<readonly BrandCategoryGroup[]>(
    () =>
      isApproved
        ? approvedRequests.map((request) => ({
            name: request.brandName,
            categories: request.categories ?? [],
          }))
        : DEMO_BRANDS,
    [isApproved, approvedRequests],
  );

  const fallbackBrand =
    brands.length === 1 ? (brands[0]?.name ?? ALL_BRANDS) : ALL_BRANDS;
  const activeBrand = brands.some((brand) => brand.name === selectedBrand)
    ? selectedBrand
    : fallbackBrand;
  const visibleBrands =
    activeBrand === ALL_BRANDS
      ? brands
      : brands.filter((brand) => brand.name === activeBrand);

  const handleDemoToggle = () => {
    try {
      brandService.setDemoApproved(supplierKey, !demoApproved);
      setDemoError("");
    } catch (err) {
      setDemoError(
        err instanceof Error ? err.message : "Could not update demo approval.",
      );
    }
  };

  return (
    <Panel className="p-5 sm:p-6">
      {accessDenied && !hasAccess && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-caution-border bg-caution-surface px-4 py-3 text-sm text-caution-foreground"
        >
          Brand tools are available after ARB approves a brand request for your
          account.
        </div>
      )}

      {hasAccess ? (
        <section aria-labelledby="supply-categories-heading">
          <h2
            className="text-lg font-semibold text-foreground"
            id="supply-categories-heading"
          >
            What you supply
          </h2>
          <p className="mt-2 text-sm text-secondary-text">
            Your categories help ARB send relevant enquiries. Choose a brand to
            see its categories.
          </p>

          <div
            role="group"
            aria-label="Filter categories by brand"
            className="mt-5 flex flex-wrap gap-2"
          >
            {brands.length > 1 && (
              <button
                type="button"
                aria-pressed={activeBrand === ALL_BRANDS}
                onClick={() => setSelectedBrand(ALL_BRANDS)}
                className={filterClass(activeBrand === ALL_BRANDS)}
              >
                All brands
              </button>
            )}
            {brands.map((brand) => (
              <button
                key={brand.name}
                type="button"
                aria-pressed={activeBrand === brand.name}
                onClick={() => setSelectedBrand(brand.name)}
                className={filterClass(activeBrand === brand.name)}
              >
                {brand.name}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-5">
            {visibleBrands.map((brand) => (
              <div key={brand.name}>
                {activeBrand === ALL_BRANDS && (
                  <h3 className="mb-2 wrap-break-word text-sm font-semibold text-foreground">
                    {brand.name}
                  </h3>
                )}
                <CategoryBadges categories={brand.categories} />
              </div>
            ))}
          </div>

          <p className="mt-5 text-sm text-secondary-text">
            Brand Register, Brand Reports, Brand Customer support and Brand
            website setting are available in the sidebar.
          </p>
          {demoApproved && !isApproved && (
            <p className="mt-2 text-xs text-secondary-text">
              Showing sample brands from demo approval. No brand request has
              been approved by ARB.
            </p>
          )}
        </section>
      ) : (
        <section aria-labelledby="brands-heading">
          <h2
            className="text-lg font-semibold text-foreground"
            id="brands-heading"
          >
            Brands
          </h2>
          <div className="mt-2 text-sm text-secondary-text">
            {!latestRequest && (
              <p>
                Brand tools and brand categories are hidden until ARB approves a
                brand request. Submit a request with proof of authorization to
                get started.
              </p>
            )}
            {pendingRequest && (
              <p>
                Your request for{" "}
                <span className="font-semibold text-foreground">
                  {pendingRequest.brandName}
                </span>{" "}
                is under review. Brand tools will appear once ARB approves it.
              </p>
            )}
            {!pendingRequest && latestRequest?.status === "rejected" && (
              <p>
                Your request for{" "}
                <span className="font-semibold text-foreground">
                  {latestRequest.brandName}
                </span>{" "}
                was rejected
                {latestRequest.rejectionReason
                  ? `: ${latestRequest.rejectionReason}`
                  : "."}{" "}
                You can submit a new request.
              </p>
            )}
          </div>
        </section>
      )}

      {!hasAccess && requests.length > 0 && (
        <div className="mt-7">
          <h3 className="text-sm font-semibold text-foreground">
            Brand requests
          </h3>
          <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
            {requests.map((request) => {
              const badge = STATUS_BADGE[request.status];
              const categoryCount = request.categories?.length ?? 0;
              return (
                <li
                  key={request.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="wrap-break-word font-medium text-foreground">
                      {request.brandName}
                    </p>
                    <p className="text-xs text-secondary-text">
                      {request.relationship} · {categoryCount}{" "}
                      {categoryCount === 1 ? "category" : "categories"} ·
                      Submitted {formatDate(request.submittedAt)}
                    </p>
                  </div>
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {!hasAccess && (
        <div className="mt-7 flex flex-wrap gap-3">
          <Button
            onClick={onRequestBrand}
            variant="secondary"
            disabled={!!pendingRequest || !supplierKey}
            title={
              pendingRequest
                ? "A brand request is already under review."
                : undefined
            }
          >
            <PlusIcon className="size-4" />
            {pendingRequest ? "Request under review" : "Add new brand request"}
          </Button>
        </div>
      )}

      <div className="mt-6 border-t border-dashed border-border pt-4">
        <PageNotice icon={ShieldIcon}>
          Demo only: simulates ARB approval to show or hide brand tools. It does
          not change any brand request.
        </PageNotice>
        <Button
          className="mt-3"
          onClick={handleDemoToggle}
          variant="ghost"
          role="switch"
          aria-checked={demoApproved}
          disabled={!supplierKey}
        >
          Demo approval: {demoApproved ? "On (approved)" : "Off (not approved)"}
        </Button>
        {demoError && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {demoError}
          </p>
        )}
      </div>
    </Panel>
  );
};

export default CategoriesSection;

const CategoryBadges: FC<{ categories: readonly string[] }> = ({
  categories,
}) =>
  categories.length > 0 ? (
    <ul className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <li key={category}>
          <Badge tone="success">{category}</Badge>
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-sm text-secondary-text">
      No categories added for this brand yet.
    </p>
  );
