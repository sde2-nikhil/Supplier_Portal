import type { RecordDetailsState } from "@/components/record/types";
import { useCallback, useEffect, useState } from "react";

type Result<T> =
  | { status: "not_found" }
  | { status: "error"; message: string }
  | { status: "success"; record: T };

interface Entry<T> {
  key: string;
  tick: number;
  result: Result<T>;
}

export const useRecordDetails = <T>(
  id: string | undefined,
  load: (id: string, signal: AbortSignal) => Promise<T>,
  isNotFound: (error: unknown) => boolean,
  errorMessage: string,
) => {
  const [attempt, setAttempt] = useState(0);
  const [tick, setTick] = useState(0);
  const [entry, setEntry] = useState<Entry<T> | null>(null);
  const key = `${id ?? ""}:${attempt}`;

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    load(id, controller.signal).then(
      (record) => {
        if (!controller.signal.aborted)
          setEntry({ key, tick, result: { status: "success", record } });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (isNotFound(error)) {
          setEntry({ key, tick, result: { status: "not_found" } });
          return;
        }
        setEntry((current) =>
          current?.key === key && current.result.status === "success"
            ? { ...current, tick }
            : { key, tick, result: { status: "error", message: errorMessage } },
        );
      },
    );

    return () => controller.abort();
  }, [id, key, tick, load, isNotFound, errorMessage]);

  const refresh = useCallback(() => setTick((count) => count + 1), []);
  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  const apply = useCallback(
    (record: T) =>
      setEntry({ key, tick, result: { status: "success", record } }),
    [key, tick],
  );

  let state: RecordDetailsState<T>;
  if (!id) state = { status: "not_found" };
  else if (!entry || entry.key !== key) state = { status: "loading" };
  else if (entry.result.status === "success")
    state = {
      status: "success",
      record: entry.result.record,
      refreshing: entry.tick !== tick,
    };
  else state = entry.result;

  return { state, refresh, retry, apply };
};
