import { useTheme } from "@/hooks/useTheme";
import { THEMES } from "@/constants/theme";
import type { FC } from "react";

const LABELS = { light: "Light", dark: "Dark", system: "System" } as const;

export const ThemeToggle: FC = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="inline-flex rounded-lg border border-border bg-surface p-0.5"
    >
      {THEMES.map((value) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => setTheme(value)}
            className={
              "rounded-md px-3 py-1 text-xs font-medium transition-colors " +
              (active
                ? "bg-primary text-primary-foreground"
                : "text-secondary-text hover-invert")
            }
          >
            {LABELS[value]}
          </button>
        );
      })}
    </div>
  );
};
