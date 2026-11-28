import type { ServiceMilestone } from "@/features/service-milestone/types";
import type { ReactNode } from "react";

export interface ServiceMilestoneModalContextValue {
  openServiceMilestone: (
    milestone: ServiceMilestone,
    onUpdated?: () => void,
  ) => void;
  closeServiceMilestoneModal: () => void;
}

export interface ServiceMilestoneModalProviderProps {
  children: ReactNode;
}

export interface ActiveModal {
  milestone: ServiceMilestone;
  onUpdated?: () => void;
}
