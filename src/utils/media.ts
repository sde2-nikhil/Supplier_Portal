const DARK_QUERY = "(prefers-color-scheme: dark)";

let darkQuery: MediaQueryList | null = null;

function getQueryDark(): MediaQueryList | null {
  if (darkQuery) return darkQuery;
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return null;
  }

  darkQuery = window.matchMedia(DARK_QUERY);
  return darkQuery;
}

export function getSystemPrefersDark(): boolean {
  const mq = getQueryDark();
  return mq?.matches ?? false;
}

export const getServerPrefersDark = (): boolean => false;

export function subscribeSystemTheme(onChange: () => void): () => void {
  const mq = getQueryDark();
  if (!mq) return () => {};

  const controller = new AbortController();
  mq.addEventListener("change", onChange, { signal: controller.signal });
  return () => controller.abort();
}
