import type { ServiceMilestone } from "@/features/service-milestone/types";

export interface ServiceMilestoneModalProps {
  milestone: ServiceMilestone;
  onClose: () => void;
  onUpdated?: () => void;
}
