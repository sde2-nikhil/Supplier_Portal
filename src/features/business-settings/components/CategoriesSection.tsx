import PageNotice from "@/components/common/PageNotice";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { ShieldIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { APP_ROUTES } from "@/constants/routes";
import { brandService } from "@/features/brands/brand.service";
import {
  ACCESS_STATUS_BADGE,
  ALL_BRANDS,
} from "@/features/business-settings/constants";
import { filterClass } from "@/features/business-settings/utils";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { formatDate } from "@/utils/format.utils";
import { useState, type FC } from "react";
import { Link } from "react-router-dom";

interface CategoriesSectionProps {
  accessDenied?: boolean;
}

const CategoriesSection: FC<CategoriesSectionProps> = ({
  accessDenied = false,
}) => {
  const {
    supplierKey,
    accessRequest,
    accessStatus,
    isAccessApproved,
    demoApproved,
    hasAccess,
    approvedBrands,
    underReviewCount,
  } = useBrandAccess();
  const [selectedBrand, setSelectedBrand] = useState<string>(ALL_BRANDS);
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const fallbackBrand =
    approvedBrands.length === 1
      ? (approvedBrands[0]?.name ?? ALL_BRANDS)
      : ALL_BRANDS;

  const activeBrand = approvedBrands.some(
    (brand) => brand.name === selectedBrand,
  )
    ? selectedBrand
    : fallbackBrand;

  const visibleBrands =
    activeBrand === ALL_BRANDS
      ? approvedBrands
      : approvedBrands.filter((brand) => brand.name === activeBrand);

  const runAction = (action: () => void, success: string) => {
    try {
      action();
      setActionError("");
      setActionMessage(success);
    } catch (err) {
      setActionMessage("");
      setActionError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    }
  };

  const handleRequestAccess = () =>
    runAction(
      () => brandService.requestAccess(supplierKey),
      "Brand access request sent to ARB. You'll get the Brands section once it is approved.",
    );

  const handleDemoToggle = () =>
    runAction(
      () => brandService.setDemoApproved(supplierKey, !demoApproved),
      "",
    );

  return (
    <Panel className="p-5 sm:p-6">
      {accessDenied && !hasAccess && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-caution-border bg-caution-surface px-4 py-3 text-sm text-caution-foreground"
        >
          Brand tools are available after ARB enables brand access for your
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
            Categories for each of your approved brands. They help ARB send
            relevant enquiries.
          </p>

          {approvedBrands.length === 0 ? (
            <div className="mt-5 rounded-lg border border-dashed border-border p-4 text-sm text-secondary-text">
              <p>
                No approved brands yet. Register a brand and its categories in{" "}
                <Link
                  to={APP_ROUTES.brandRegister}
                  className="font-semibold text-foreground underline underline-offset-2"
                >
                  Brand Register
                </Link>
                . It appears here once ARB approves it.
              </p>
            </div>
          ) : (
            <>
              <div
                role="group"
                aria-label="Filter categories by brand"
                className="mt-5 flex flex-wrap gap-2"
              >
                {approvedBrands.length > 1 && (
                  <button
                    type="button"
                    aria-pressed={activeBrand === ALL_BRANDS}
                    onClick={() => setSelectedBrand(ALL_BRANDS)}
                    className={filterClass(activeBrand === ALL_BRANDS)}
                  >
                    All brands
                  </button>
                )}
                {approvedBrands.map((brand) => (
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
            </>
          )}

          {underReviewCount > 0 && (
            <p className="mt-4 text-sm text-secondary-text">
              {underReviewCount}{" "}
              {underReviewCount === 1 ? "brand is" : "brands are"} awaiting ARB
              review in{" "}
              <Link
                to={APP_ROUTES.brandRegister}
                className="font-semibold text-foreground underline underline-offset-2"
              >
                Brand Register
              </Link>
              .
            </p>
          )}

          {demoApproved && !isAccessApproved && (
            <p className="mt-2 text-xs text-secondary-text">
              Brand section enabled by demo approval only. ARB has not approved
              your access request.
            </p>
          )}
        </section>
      ) : (
        <section aria-labelledby="brands-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2
              className="text-lg font-semibold text-foreground"
              id="brands-heading"
            >
              Brands
            </h2>
            {accessRequest && (
              <Badge tone={ACCESS_STATUS_BADGE[accessRequest.status].tone}>
                {ACCESS_STATUS_BADGE[accessRequest.status].label}
              </Badge>
            )}
          </div>

          <div className="mt-2 text-sm text-secondary-text">
            {accessStatus === "none" && (
              <p>
                Want to sell under your own or authorized brands? Request brand
                access. Once ARB approves it, Brand Register, Brand Reports,
                Brand Customer support and Brand website setting appear in the
                sidebar.
              </p>
            )}
            {accessStatus === "pending" && accessRequest && (
              <p>
                Your request was sent on {formatDate(accessRequest.requestedAt)}{" "}
                and is under ARB review.
              </p>
            )}
            {accessStatus === "rejected" && (
              <p>
                Your request was rejected
                {accessRequest?.rejectionReason
                  ? `: ${accessRequest.rejectionReason}`
                  : "."}{" "}
                You can request access again.
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              onClick={handleRequestAccess}
              variant="secondary"
              disabled={accessStatus === "pending" || !supplierKey}
            >
              {accessStatus === "pending"
                ? "Access request pending"
                : accessStatus === "rejected"
                  ? "Request access again"
                  : "Request brand access"}
            </Button>
          </div>
        </section>
      )}

      {actionMessage && (
        <p role="status" className="mt-4 text-sm text-success-foreground">
          {actionMessage}
        </p>
      )}
      {actionError && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {actionError}
        </p>
      )}

      <div className="mt-6 border-t border-dashed border-border pt-4">
        <PageNotice icon={ShieldIcon}>
          Demo only: simulates ARB enabling the Brands section. It does not
          change your access request or brand registrations.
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
