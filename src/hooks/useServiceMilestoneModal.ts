import { ServiceMilestoneModalContext } from "@/context/service-milestone/serviceMilestoneModal-context";
import { useContext } from "react";

export const useServiceMilestoneModal = () => {
  const context = useContext(ServiceMilestoneModalContext);

  if (!context) {
    throw new Error(
      "useServiceMilestoneModal must be used inside ServiceMilestoneModalProvider.",
    );
  }

  return context;
};
