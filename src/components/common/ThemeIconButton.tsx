import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface ThemeIconButtonProps {
  className?: string;
}

export const ThemeIconButton: FC<ThemeIconButtonProps> = ({ className }) => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-lg text-foreground transition-colors hover-invert",
        className,
      )}
    >
      {isDark ? <MoonIcon /> : <SunIcon />}
    </button>
  );
};
