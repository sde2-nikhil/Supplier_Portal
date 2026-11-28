import type { RfqItem, RfqQuoteValues } from "@/features/rfq/types";
import { RFQS_MOCK } from "@/mock/rfqs.mock";

let rfqRecords = RFQS_MOCK.map((rfq) => ({ ...rfq }));

function mockResolve<T>(
  value: T,
  delayMs = 700,
  signal?: AbortSignal,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const onAbort = () => {
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      reject(signal?.reason);
    };

    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(value);
    }, delayMs);

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

const updateRfq = (id: string, update: (rfq: RfqItem) => RfqItem): void => {
  let found = false;

  rfqRecords = rfqRecords.map((rfq) => {
    if (rfq.id !== id) return rfq;

    found = true;
    return update(rfq);
  });

  if (!found) {
    throw new Error(`RFQ ${id} could not be found.`);
  }
};

export const rfqService = {
  /** Replace the mock with the RFQ API request when it is available. */
  getRfqs(signal?: AbortSignal): Promise<RfqItem[]> {
    const snapshot = rfqRecords.map((rfq) => ({
      ...rfq,
      quote: rfq.quote ? { ...rfq.quote } : undefined,
    }));

    return mockResolve(snapshot, 700, signal);
  },

  async saveQuoteDraft(id: string, quote: RfqQuoteValues): Promise<void> {
    updateRfq(id, (rfq) => ({
      ...rfq,
      status: "draft",
      quote: { ...quote },
    }));
  },

  async submitQuote(id: string, quote: RfqQuoteValues): Promise<void> {
    updateRfq(id, (rfq) => ({
      ...rfq,
      status: "submitted",
      quote: { ...quote },
      revision: (rfq.revision ?? 0) + 1,
    }));
  },
};
