import type { ServiceMilestoneModalContextValue } from "@/context/service-milestone/types";
import { createContext } from "react";

export const ServiceMilestoneModalContext =
  createContext<ServiceMilestoneModalContextValue | null>(null);
