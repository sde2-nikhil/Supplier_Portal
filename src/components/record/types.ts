import type { ComponentType, ReactNode, SVGProps } from "react";

export type RecordTone =
  "neutral" | "attention" | "warning" | "info" | "success" | "danger" | "amber";

export type RecordIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface RecordStatusMeta {
  label: string;
  tone: RecordTone;
  headline: string;
  description: string;
}

export interface RecordActivityEntry {
  id: string;
  at: string;
  actor: string;
  title: string;
  description?: string;
}

export interface DemoAction<A extends string> {
  id: A;
  label: string;
  enabled: boolean;
}

export interface SummaryItem<F extends string> {
  id: string;
  label: string;
  value: number;
  filter?: F;
  highlight?: boolean;
}

export type RecordDetailsState<T> =
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error"; message: string }
  | { status: "success"; record: T; refreshing: boolean };

export interface RecordFact {
  label: string;
  value: ReactNode;
  wide?: boolean;
}

export interface RecordError {
  message: string;
  stale: boolean;
}
