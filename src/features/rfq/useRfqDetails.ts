import { rfqService, RfqServiceError } from "@/features/rfq/rfq.service";
import type { RfqItem } from "@/features/rfq/types";
import { useRecordDetails } from "@/hooks/useRecordDetails";

export type RfqDetailsState =
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error"; message: string }
  | { status: "success"; rfq: RfqItem; refreshing: boolean };

const LOAD_ERROR =
  "We couldn't load this RFQ. Check your connection and try again.";

const loadRfq = (id: string, signal: AbortSignal) =>
  rfqService.getRfq(id, signal);

const isRfqNotFound = (error: unknown) =>
  error instanceof RfqServiceError && error.code === "not_found";

export const useRfqDetails = (rfqId: string | undefined) => {
  const { state, refresh, retry, apply } = useRecordDetails(
    rfqId,
    loadRfq,
    isRfqNotFound,
    LOAD_ERROR,
  );

  const rfqState: RfqDetailsState =
    state.status === "success"
      ? { status: "success", rfq: state.record, refreshing: state.refreshing }
      : state;

  return { state: rfqState, refresh, retry, apply };
};
