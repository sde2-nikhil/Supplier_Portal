import { businessSerivce } from "@/features/business-settings/business.service";
import { buildSettingsContext } from "@/features/business-settings/requestUtils";
import type { ProfileDetails } from "@/features/business-settings/types";
import { isSameBusiness } from "@/features/business-settings/utils";
import { useAuth } from "@/hooks/useAuth";

const EMPTY: Partial<ProfileDetails> = {};

export const useBusinessContext = (
  overlay: Partial<ProfileDetails> = EMPTY,
) => {
  const { session, switchSupplier } = useAuth();
  if (!session) return null;

  const activeSupplier = {
    ...session.supplier,
    id: `${session.supplier.name}:${session.supplier.country}`,
  };
  const profiles = businessSerivce.getProfiles(
    session.user.mobile,
    activeSupplier,
  );
  const active = profiles.find((profile) =>
    isSameBusiness(profile, session.supplier),
  );
  const savedBusiness = active?.createdAt ? active : undefined;

  return {
    session,
    switchSupplier,
    activeSupplier,
    profiles,
    savedBusiness,
    context: buildSettingsContext(session, savedBusiness, overlay),
  };
};
