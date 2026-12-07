import SummaryStrip from "@/components/record/SummaryStrip";
import type { SummaryItem } from "@/components/record/types";
import type { RfqFilter } from "@/features/rfq/types";
import { type FC } from "react";

export type RfqSummaryItem = SummaryItem<RfqFilter>;

interface RfqSummaryStripProps {
  items: readonly RfqSummaryItem[];
  activeFilter: RfqFilter;
  onSelect: (filter: RfqFilter) => void;
}

const RfqSummaryStrip: FC<RfqSummaryStripProps> = (props) => (
  <SummaryStrip<RfqFilter> {...props} resetValue="all" />
);

export default RfqSummaryStrip;
