import { brandService, getSupplierKey } from "@/features/brands/brand.service";
import { EMPTY_BRAND_STATE } from "@/features/brands/constants";
import type { BrandAccessStatus } from "@/features/brands/types";
import type { BrandCategoryGroup } from "@/features/business-settings/types";
import { useAuth } from "@/hooks/useAuth";
import { useMemo, useSyncExternalStore } from "react";

const getServerSnapshot = () => null;

export const useBrandAccess = () => {
  const { session } = useAuth();
  const raw = useSyncExternalStore(
    brandService.subscribe,
    brandService.getSnapshot,
    getServerSnapshot,
  );
  const supplierKey = session ? getSupplierKey(session.supplier.name) : "";

  return useMemo(() => {
    const state =
      (supplierKey && brandService.parse(raw)[supplierKey]) ||
      EMPTY_BRAND_STATE;

    const registrations = [...state.registrations].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt),
    );

    const approvedBrands: BrandCategoryGroup[] = registrations
      .filter((registration) => registration.status === "approved")
      .map((registration) => ({
        name: registration.brandName,
        categories: registration.categories,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const accessStatus: BrandAccessStatus | "none" =
      state.accessRequest?.status ?? "none";
    const isAccessApproved = accessStatus === "approved";

    return {
      supplierKey,
      accessRequest: state.accessRequest,
      accessStatus,
      isAccessApproved,
      demoApproved: state.demoApproved,
      hasAccess: isAccessApproved || state.demoApproved,
      registrations,
      approvedBrands,
      approvedBrandNames: approvedBrands.map((brand) => brand.name),
      underReviewCount: registrations.filter(
        (registration) => registration.status === "under_review",
      ).length,
    };
  }, [raw, supplierKey]);
};

export type BrandAccessState = ReturnType<typeof useBrandAccess>;
