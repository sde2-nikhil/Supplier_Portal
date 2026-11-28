import type { BackButtonConfig } from "@/app/types";
import { ROUTES } from "@/constants/routes";
import { isAuthRouteHandle } from "@/utils/routes";
import { useMatches } from "react-router-dom";

const DEFAULT_BACK: BackButtonConfig = {
  to: ROUTES.root,
  label: "Back to home",
};

export const useAuthBack = (): BackButtonConfig => {
  const handle = useMatches().at(-1)?.handle;
  return (isAuthRouteHandle(handle) && handle.back) || DEFAULT_BACK;
};
