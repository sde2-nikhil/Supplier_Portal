import { rfqService, RfqServiceError } from "@/features/rfq/rfq.service";
import type { RfqItem } from "@/features/rfq/types";
import { useCallback, useEffect, useState } from "react";

export type RfqDetailsState =
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error"; message: string }
  | { status: "success"; rfq: RfqItem; refreshing: boolean };

type Result =
  | { status: "not_found" }
  | { status: "error"; message: string }
  | { status: "success"; rfq: RfqItem };

interface Entry {
  key: string;
  tick: number;
  result: Result;
}

const LOAD_ERROR =
  "We couldn't load this RFQ. Check your connection and try again.";

export const useRfqDetails = (rfqId: string | undefined) => {
  const [attempt, setAttempt] = useState(0);
  const [tick, setTick] = useState(0);
  const [entry, setEntry] = useState<Entry | null>(null);
  const key = `${rfqId ?? ""}:${attempt}`;

  useEffect(() => {
    if (!rfqId) return;
    const controller = new AbortController();

    rfqService.getRfq(rfqId, controller.signal).then(
      (rfq) => {
        if (!controller.signal.aborted)
          setEntry({ key, tick, result: { status: "success", rfq } });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof RfqServiceError && error.code === "not_found") {
          setEntry({ key, tick, result: { status: "not_found" } });
          return;
        }
        setEntry((current) =>
          current?.key === key && current.result.status === "success"
            ? { ...current, tick }
            : { key, tick, result: { status: "error", message: LOAD_ERROR } },
        );
      },
    );

    return () => controller.abort();
  }, [rfqId, key, tick]);

  const refresh = useCallback(() => setTick((count) => count + 1), []);
  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  const apply = useCallback(
    (rfq: RfqItem) =>
      setEntry({ key, tick, result: { status: "success", rfq } }),
    [key, tick],
  );

  let state: RfqDetailsState;
  if (!rfqId) state = { status: "not_found" };
  else if (!entry || entry.key !== key) state = { status: "loading" };
  else if (entry.result.status === "success")
    state = {
      status: "success",
      rfq: entry.result.rfq,
      refreshing: entry.tick !== tick,
    };
  else state = entry.result;

  return { state, refresh, retry, apply };
};
