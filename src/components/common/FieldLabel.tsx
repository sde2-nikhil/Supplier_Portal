import { cn } from "@/utils/cn";
import { useId, type FC } from "react";

interface FieldLabelProps {
  label: string;
  fieldId?: string;
  className?: string;
}

const FieldLabel: FC<FieldLabelProps> = ({ label, className, fieldId }) => {
  const generatedId = useId();
  const textId = fieldId || generatedId;

  return (
    <label
      htmlFor={textId}
      className={cn(
        "mb-1.5 block text-sm font-medium text-foreground",
        className,
      )}
    >
      {label}
    </label>
  );
};

export default FieldLabel;
