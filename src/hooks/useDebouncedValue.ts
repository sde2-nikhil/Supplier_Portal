import { useEffect, useState } from "react";

interface Props {
  value: string;
  delayMs?: number;
}

export const useDebouncedValue = ({ value, delayMs = 300 }: Props): string => {
  const normalizedValue = value.trim().toLocaleLowerCase();
  const safeDelay = Number.isFinite(delayMs) ? Math.max(0, delayMs) : 300;
  const effectiveDelay = normalizedValue === "" ? 0 : safeDelay;

  const [debouncedValue, setDebouncedValue] = useState(normalizedValue);

  useEffect(() => {
    if (effectiveDelay === 0) {
      setDebouncedValue(normalizedValue);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setDebouncedValue(normalizedValue);
    }, effectiveDelay);

    return () => window.clearTimeout(timeoutId);
  }, [normalizedValue, effectiveDelay]);

  return debouncedValue;
};
