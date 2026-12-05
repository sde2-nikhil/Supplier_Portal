import { useCallback, useEffect, useRef, useState } from "react";

export type SaveTone = "success" | "warning" | "error";

export interface SaveStatusState {
  id: number;
  tone: SaveTone;
  text: string;
}

const STORAGE_WARNING =
  "Saved for this session only. Browser storage is full or blocked.";

export const useSaveStatus = () => {
  const [status, setStatus] = useState<SaveStatusState | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = useCallback((tone: SaveTone, text: string) => {
    window.clearTimeout(timer.current);
    setStatus({ id: Date.now(), tone, text });
    timer.current = window.setTimeout(
      () => setStatus(null),
      tone === "success" ? 2500 : 6000,
    );
  }, []);

  const report = useCallback(
    (persisted: boolean, successText = "Saved") =>
      persisted
        ? show("success", successText)
        : show("warning", STORAGE_WARNING),
    [show],
  );

  return { status, show, report };
};
