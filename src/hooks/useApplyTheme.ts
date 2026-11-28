import { useLayoutEffect } from "react";
import type { ResolvedTheme } from "@/context/theme/theme.types";

export function useApplyTheme(mode: ResolvedTheme): void {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
  }, [mode]);
}
