import {
  brandService,
  EMPTY_BRAND_ACCESS,
  getSupplierKey,
} from "@/features/brands/brand.service";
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
    const access =
      (supplierKey && brandService.parse(raw)[supplierKey]) ||
      EMPTY_BRAND_ACCESS;

    const requests = [...access.requests].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt),
    );
    const approvedRequests = requests.filter((r) => r.status === "approved");
    const pendingRequest = requests.find((r) => r.status === "pending") ?? null;
    const isApproved = approvedRequests.length > 0;

    return {
      supplierKey,
      requests,
      approvedRequests,
      pendingRequest,
      latestRequest: requests[0] ?? null,
      isApproved,
      demoApproved: access.demoApproved,
      hasAccess: isApproved || access.demoApproved,
    };
  }, [raw, supplierKey]);
};

export type BrandAccessState = ReturnType<typeof useBrandAccess>;
