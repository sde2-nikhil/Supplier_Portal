import { ReturnCaseModalContext } from "@/context/return-case/returnCaseModal-context";
import { useContext } from "react";

export const useReturnCaseModal = () => {
  const context = useContext(ReturnCaseModalContext);

  if (!context) {
    throw new Error(
      "useReturnCaseModal must be used inside ReturnCaseModalProvider.",
    );
  }

  return context;
};
