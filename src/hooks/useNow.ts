import { useEffect, useState } from "react";

export const useNow = (intervalMs = 30_000, wakeAt?: Date | null): number => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    const onVisible = () => {
      if (document.visibilityState === "visible") setNow(Date.now());
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [intervalMs]);

  const wakeTime = wakeAt?.getTime();

  useEffect(() => {
    if (wakeTime === undefined) return;
    const delay = wakeTime - Date.now();
    if (delay <= 0 || delay > 2_147_000_000) return;
    const id = window.setTimeout(() => setNow(Date.now()), delay + 50);
    return () => window.clearTimeout(id);
  }, [wakeTime]);

  return now;
};
