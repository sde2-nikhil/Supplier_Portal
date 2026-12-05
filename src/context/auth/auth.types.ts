import type { AuthSession, SupplierAccount } from "@/features/auth/types";

export interface AuthContextValue {
  session: AuthSession | null;
  login: (session: AuthSession) => void;
  logout: () => void;
  switchSupplier: (supplier: SupplierAccount) => void;
  updateUser: (patch: Partial<Pick<AuthSession["user"], "name">>) => boolean;
}
