import { STORAGE_KEYS } from "@/constants/storage.keys";
import { AuthContext } from "@/context/auth/auth-context";
import { isAuthSession } from "@/features/auth/auth.utils";
import type { AuthSession, SupplierAccount } from "@/features/auth/types";
import { storageService } from "@/services/storage.service";
import { markUserLogout } from "@/utils/logoutIntent.utils";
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

  const clearSession = useCallback(() => {
    storageService.remove(KEY);
  }, []);

  const logout = useCallback(() => {
    markUserLogout();
    clearSession();
  }, [clearSession]);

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

  const updateUser = useCallback(
    (patch: Partial<Pick<AuthSession["user"], "name">>) => {
      if (!session) return false;
      return storageService.set(KEY, {
        ...session,
        user: { ...session.user, ...patch },
      });
    },
    [session],
  );

  useEffect(() => {
    if (raw && !session) storageService.remove(KEY);
  }, [raw, session]);

  const expiresAt = session?.expiresAt;
  const expire = clearSession;

  useEffect(() => {
    if (!expiresAt) return;
    const delay = Math.min(Math.max(expiresAt - Date.now(), 0), MAX_TIMEOUT);
    const id = window.setTimeout(expire, delay);
    return () => window.clearTimeout(id);
  }, [expiresAt, expire]);

  const value = useMemo(
    () => ({ session, login, logout, switchSupplier, updateUser }),
    [session, login, logout, switchSupplier, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
