import { dashboardService } from "@/features/dashboard/dashboard.service";
import { useAsyncData } from "@/hooks/useAsyncData";

const ERROR_MESSAGE =
  "We couldn't load your dashboard. Check your connection and try again.";

export const useDashboard = () =>
  useAsyncData(dashboardService.getOverview, ERROR_MESSAGE);
