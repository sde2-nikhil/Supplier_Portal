import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface DetailFieldProps {
  label: string;
  value?: ReactNode;
  className?: string;
}

const DetailField: FC<DetailFieldProps> = ({ label, value, className }) => {
  const isEmpty =
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "");

  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-sm leading-5 text-secondary-text">{label}</dt>
      <dd className="mt-0.5 wrap-break-word text-base leading-6 text-foreground">
        {isEmpty ? "—" : value}
      </dd>
    </div>
  );
};

export default DetailField;
