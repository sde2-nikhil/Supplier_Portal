import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  const controller = new AbortController();
  window.addEventListener("online", onChange, { signal: controller.signal });
  window.addEventListener("offline", onChange, { signal: controller.signal });
  return () => controller.abort();
}

export const useOnlineStatus = (): boolean => {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
};
