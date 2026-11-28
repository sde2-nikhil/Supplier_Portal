import type { RfqItem, RfqQuoteValues } from "@/features/rfq/types";

export const getDefaultValidUntil = () => {
  const date = new Date();
  date.setDate(date.getDate() + 4);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

export const getInitialQuote = (rfq: RfqItem): RfqQuoteValues =>
  rfq.quote ?? {
    unitRate: "2450",
    leadTimeDays: "10",
    validUntil: getDefaultValidUntil(),
    paymentTerms: "advance_50",
    notes: "",
  };
