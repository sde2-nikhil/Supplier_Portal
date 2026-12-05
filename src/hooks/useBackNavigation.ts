import type { FromLocationState } from "@/types/navigation.types";
import {
  findNavItem,
  fromLocation,
  isFromLocationState,
} from "@/utils/navigation.utils";
import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

interface UseBackNavigationOptions {
  fallback: string;
  fallbackLabel?: string;
}

interface BackNavigation {
  goBack: () => void;
  label: string;
  from: string | null;
}

const historyIndex = () =>
  (window.history.state as { idx?: number } | null)?.idx ?? 0;

export const useBackNavigation = ({
  fallback,
  fallbackLabel = "previous page",
}: UseBackNavigationOptions): BackNavigation => {
  const navigate = useNavigate();
  const location = useLocation();

  const from = isFromLocationState(location.state) ? location.state.from : null;

  const label = useMemo(() => {
    const target = from ?? fallback;
    return findNavItem(target)?.label ?? fallbackLabel;
  }, [from, fallback, fallbackLabel]);

  const goBack = useCallback(() => {
    if (historyIndex() > 0) {
      navigate(-1);
      return;
    }

    navigate(from ?? fallback, { replace: true });
  }, [navigate, label, from]);

  return { goBack, label, from };
};

export const useFromState = (): FromLocationState => {
  const { pathname, search, hash } = useLocation();

  return useMemo(
    () => fromLocation({ pathname, search, hash }),
    [pathname, search, hash],
  );
};
