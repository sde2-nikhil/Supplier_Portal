import {
  useCallback,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { STORAGE_KEYS } from "@/constants/storage.keys";
import { DEFAULT_THEME, isTheme, THEME_COLORS } from "@/constants/theme";
import type { ResolvedTheme, Theme } from "@/context/theme/theme.types";
import { storageService } from "@/services/storage.service";
import {
  getServerPrefersDark,
  getSystemPrefersDark,
  subscribeSystemTheme,
} from "@/utils/media";
import { ThemeContext } from "@/context/theme/theme-context";
import { useApplyTheme } from "@/hooks/useApplyTheme";
import { runThemeTransition } from "@/utils/themeTransition";

const readTheme = (): Theme =>
  storageService.get<Theme>(STORAGE_KEYS.theme, DEFAULT_THEME, isTheme);

const subscribeTheme = (onChange: () => void) =>
  storageService.subscribe(STORAGE_KEYS.theme, onChange);

const getServerTheme = (): Theme => DEFAULT_THEME;

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, getServerTheme);

  const systemDark = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemPrefersDark,
    getServerPrefersDark,
  );

  const resolvedTheme: ResolvedTheme =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useApplyTheme(resolvedTheme);

  const setTheme = useCallback((next: Theme) => {
    if (!isTheme(next) || next === readTheme()) return;

    runThemeTransition(() => {
      storageService.set(STORAGE_KEYS.theme, next);
    });
  }, []);

  const toggleTheme = useCallback(
    () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
    [resolvedTheme, setTheme],
  );

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>
      <meta name="theme-color" content={THEME_COLORS[resolvedTheme]} />
      {children}
    </ThemeContext.Provider>
  );
};
