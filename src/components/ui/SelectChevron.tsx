import { ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface SelectChevronProps {
  open: boolean;
}

const SelectChevron: FC<SelectChevronProps> = ({ open }) => {
  return (
    <span className="relative size-4 shrink-0">
      <ChevronDownIcon
        className={cn(
          "absolute inset-0 size-4 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
          open ? "translate-y-1 opacity-0" : "translate-y-0 opacity-100",
        )}
      />
      <ChevronUpIcon
        className={cn(
          "absolute inset-0 size-4 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
          open ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
        )}
      />
    </span>
  );
};

export default SelectChevron;
