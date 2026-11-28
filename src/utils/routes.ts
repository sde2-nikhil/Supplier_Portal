import type { AuthRouteHandle } from "@/app/types";

export function isAuthRouteHandle(value: unknown): value is AuthRouteHandle {
  return typeof value === "object" && value !== null;
}
