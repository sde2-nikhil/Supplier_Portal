import { NAV_GROUPS, NAV_ITEMS } from "@/constants/navigation";
import type {
  FlatNavItem,
  FromLocationState,
  NavAccess,
  NavGroup,
} from "@/types/navigation.types";

const normalizePath = (path: string): string => {
  const clean = (path.split(/[?#]/)[0] ?? "")
    .replace(/\/{2,}/g, "/")
    .toLowerCase();
  return clean.length > 1 ? clean.replace(/\/+$/, "") : clean || "/";
};

function matchesPath(itemPath: string, pathname: string, end = false): boolean {
  const base = normalizePath(itemPath);
  const current = normalizePath(pathname);
  if (current === base) return true;
  return !end && current.startsWith(`${base}/`);
}

export function findNavItem(pathname: string): FlatNavItem | undefined {
  let best: FlatNavItem | undefined;
  for (const item of NAV_ITEMS) {
    if (!matchesPath(item.path, pathname, item.end)) continue;
    if (!best || item.path.length > best.path.length) best = item;
  }
  return best;
}

const canAccess = (
  entry: { requiresBrandAccess?: boolean },
  access: NavAccess,
) => !entry.requiresBrandAccess || access.brandAccess;

export const getVisibleNavGroups = (access: NavAccess): readonly NavGroup[] =>
  NAV_GROUPS.filter((group) => canAccess(group, access));

export function searchNav(query: string, access: NavAccess): FlatNavItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return NAV_ITEMS.filter(
    (item) =>
      canAccess(item, access) &&
      [item.label, item.groupTitle, ...(item.keywords ?? [])].some((text) =>
        text.toLowerCase().includes(q),
      ),
  );
}

export const isSafeInternalPath = (path: string): boolean =>
  path.startsWith("/") && !path.startsWith("//") && !path.includes("\\");

export const isFromLocationState = (
  value: unknown,
): value is FromLocationState =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Partial<FromLocationState>).from === "string" &&
  isSafeInternalPath((value as FromLocationState).from);

export const fromLocation = (location: {
  pathname: string;
  search?: string;
  hash?: string;
}): FromLocationState => ({
  from: `${location.pathname}${location.search ?? ""}${location.hash ?? ""}`,
});
