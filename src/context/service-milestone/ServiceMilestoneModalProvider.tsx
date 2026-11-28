import ServiceMilestoneModal from "@/components/modal/serviceMilestoneModal/ServiceMilestoneModal";
import { ServiceMilestoneModalContext } from "@/context/service-milestone/serviceMilestoneModal-context";
import type {
  ActiveModal,
  ServiceMilestoneModalProviderProps,
} from "@/context/service-milestone/types";
import type { ServiceMilestone } from "@/features/service-milestone/types";
import { useCallback, useState, type FC } from "react";

const ServiceMilestoneModalProvider: FC<ServiceMilestoneModalProviderProps> = ({
  children,
}) => {
  const [activeModal, setActiveModal] = useState<ActiveModal | null>(null);

  const openServiceMilestone = useCallback(
    (milestone: ServiceMilestone, onUpdated?: () => void) => {
      setActiveModal({ milestone, onUpdated });
    },
    [],
  );

  const closeServiceMilestoneModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  return (
    <ServiceMilestoneModalContext.Provider
      value={{ openServiceMilestone, closeServiceMilestoneModal }}
    >
      {children}

      {activeModal && (
        <ServiceMilestoneModal
          key={activeModal.milestone.id}
          milestone={activeModal.milestone}
          onClose={closeServiceMilestoneModal}
          onUpdated={activeModal.onUpdated}
        />
      )}
    </ServiceMilestoneModalContext.Provider>
  );
};

export default ServiceMilestoneModalProvider;
