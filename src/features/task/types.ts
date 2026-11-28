import type { AttentionKind } from "@/features/dashboard/types";

export interface TaskItem {
  id: string;
  kind: AttentionKind;
  title: string;
  subtitle?: string;
  actionLabel: string;
  to: string;
  urgent?: boolean;
  referenceId?: string;
}
