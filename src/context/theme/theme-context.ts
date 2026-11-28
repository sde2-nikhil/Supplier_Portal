import type { ThemeContextValue } from "@/context/theme/theme.types";
import { createContext } from "react";

export const ThemeContext = createContext<ThemeContextValue | null>(null);
