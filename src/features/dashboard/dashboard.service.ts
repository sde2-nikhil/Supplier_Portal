import type { DashboardData } from "@/features/dashboard/types";
import { DASHBOARD_MOCK } from "@/mock/dashboard.mock";

const DELAY_MS = 700;

export const dashboardService = {
  /** TODO: replace the body with a real request, e.g. fetch("/api/supplier/overview", { signal }). */
  getOverview(signal?: AbortSignal): Promise<DashboardData> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(signal.reason);
      const id = window.setTimeout(() => resolve(DASHBOARD_MOCK), DELAY_MS);
      signal?.addEventListener(
        "abort",
        () => {
          window.clearTimeout(id);
          reject(signal.reason);
        },
        { once: true },
      );
    });
  },
};
