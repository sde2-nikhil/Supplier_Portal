import { NAV_ITEMS } from "@/constants/navigation";
import type { FlatNavItem } from "@/types/navigation.types";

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

export function searchNav(query: string): FlatNavItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return NAV_ITEMS.filter((item) =>
    [item.label, item.groupTitle, ...(item.keywords ?? [])].some((text) =>
      text.toLowerCase().includes(q),
    ),
  );
}
