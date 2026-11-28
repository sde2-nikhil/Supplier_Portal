import { useCallback, useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: T };

type Loader<T> = (signal: AbortSignal) => Promise<T>;

/**
 * Last successful result per loader (loaders are stable service functions).
 *
 * Without it every visit to a page started from `loading`, so moving between
 * pages swapped already-seen content for a skeleton and back again — a visible
 * flicker plus a layout jump whenever the skeleton height differs from the
 * content. Cached data is shown immediately and refreshed in the background
 * (stale-while-revalidate).
 */
const cache = new WeakMap<Loader<unknown>, unknown>();

const initialState = <T>(loader: Loader<T>): AsyncState<T> =>
  cache.has(loader)
    ? { status: "success", data: cache.get(loader) as T }
    : { status: "loading" };

export function useAsyncData<T>(loader: Loader<T>, errorMessage: string) {
  const [state, setState] = useState<AsyncState<T>>(() =>
    initialState(loader),
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    new Promise<T>((resolve) => resolve(loader(controller.signal))).then(
      (data) => {
        if (controller.signal.aborted) return;
        cache.set(loader, data);
        // Same data as already on screen: skip a pointless re-render.
        setState((current) =>
          current.status === "success" && current.data === data
            ? current
            : { status: "success", data },
        );
      },
      () => {
        if (controller.signal.aborted) return;
        // Keep showing data we already have rather than replacing it with an
        // error after a failed background refresh.
        setState((current) =>
          current.status === "success"
            ? current
            : { status: "error", message: errorMessage },
        );
      },
    );
    return () => controller.abort();
  }, [loader, errorMessage, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry };
}
