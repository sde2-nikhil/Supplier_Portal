import { STORAGE_KEYS } from "@/constants/storage.keys";
import { AuthContext } from "@/context/auth/auth-context";
import { isAuthSession } from "@/features/auth/auth.utils";
import type { AuthSession, SupplierAccount } from "@/features/auth/types";
import { storageService } from "@/services/storage.service";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

const KEY = STORAGE_KEYS.session;
const MAX_TIMEOUT = 2_147_483_647;

function parseSession(raw: string | null): AuthSession | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    return isAuthSession(data) && data.expiresAt > Date.now() ? data : null;
  } catch {
    return null;
  }
}

const subscribe = (onChange: () => void) =>
  storageService.subscribe(KEY, onChange);
const getSnapshot = () => storageService.getString(KEY);
const getServerSnapshot = (): string | null => null;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const session = useMemo(() => parseSession(raw), [raw]);

  const login = useCallback((next: AuthSession) => {
    storageService.set(KEY, next);
  }, []);

  const logout = useCallback(() => {
    storageService.remove(KEY);
  }, []);

  const switchSupplier = useCallback(
    (supplier: SupplierAccount) => {
      if (!session) return;

      storageService.set(KEY, {
        ...session,
        supplier: {
          name: supplier.name,
          country: supplier.country,
          verified: supplier.verified,
        },
      });
    },
    [session],
  );

  useEffect(() => {
    if (raw && !session) storageService.remove(KEY);
  }, [raw, session]);

  const expiresAt = session?.expiresAt;

  useEffect(() => {
    if (!expiresAt) return;
    const delay = Math.min(Math.max(expiresAt - Date.now(), 0), MAX_TIMEOUT);
    const id = window.setTimeout(logout, delay);
    return () => window.clearTimeout(id);
  }, [expiresAt, logout]);

  const value = useMemo(
    () => ({ session, login, logout, switchSupplier }),
    [session, login, logout, switchSupplier],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
