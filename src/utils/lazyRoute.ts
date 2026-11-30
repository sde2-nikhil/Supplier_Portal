import type { ComponentType } from "react";
import type { RouteObject } from "react-router-dom";

type PageModule = { default: ComponentType };

export const lazyRoute = (
  loader: () => Promise<PageModule>,
): Pick<RouteObject, "lazy"> => ({
  lazy: async () => ({ Component: (await loader()).default }),
});
