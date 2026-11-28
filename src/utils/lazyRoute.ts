import type { ComponentType } from "react";

type PageModule = { default: ComponentType };

export const lazyRoute = (loader: () => Promise<PageModule>) => ({
  lazy: async () => ({ Component: (await loader()).default }),
});
