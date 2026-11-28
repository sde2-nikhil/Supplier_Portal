import { type AuthContextValue } from "@/context/auth/auth.types";
import { createContext } from "react";

export const AuthContext = createContext<AuthContextValue | null>(null);
