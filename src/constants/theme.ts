import type { ResolvedTheme, Theme } from "@/context/theme/theme.types";

export const THEMES: readonly Theme[] = ["light", "dark", "system"];
export const DEFAULT_THEME: Theme = "system";

export const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: "#F7F7F7",
  dark: "#0A0A0A",
};

export const isTheme = (value: unknown): value is Theme =>
  typeof value === "string" && (THEMES as readonly string[]).includes(value);
