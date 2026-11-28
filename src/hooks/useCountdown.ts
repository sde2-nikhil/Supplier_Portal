import { useCallback, useEffect, useState } from "react";

const MAX_SECONDS = 600;
const DEFAULT_SECONDS = 30;

export const useCountdown = (initialSeconds = 0) => {
  const [endsAt, setEndsAt] = useState(() =>
    initialSeconds > 0 ? Date.now() + initialSeconds * 1000 : 0,
  );
  const [now, setNow] = useState(() => Date.now());

  const active = endsAt > now;

  useEffect(() => {
    if (!active) return;
    const remaining = Math.ceil((endsAt - now) / 1000);
    const delay = Math.max(1, endsAt - now - (remaining - 1) * 1000);
    const id = window.setTimeout(() => setNow(Date.now()), delay);
    return () => window.clearTimeout(id);
  }, [active, endsAt, now]);

  const remaining = active ? Math.ceil((endsAt - now) / 1000) : 0;

  const start = useCallback((seconds: number) => {
    const safe =
      Number.isFinite(seconds) && seconds > 0
        ? Math.min(Math.ceil(seconds), MAX_SECONDS)
        : DEFAULT_SECONDS;
    const t = Date.now();
    setNow(t);
    setEndsAt(t + safe * 1000);
  }, []);

  return { remaining, start };
};
