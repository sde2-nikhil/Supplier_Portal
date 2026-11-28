import { type FC, type ReactNode } from "react";

interface DetailFieldProps {
  label: string;
  value: ReactNode;
}

const DetailField: FC<DetailFieldProps> = ({ label, value }) => {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-secondary-text">{label}</dt>
      <dd className="mt-1 wrap-break-word"> {value || "—"}</dd>
    </div>
  );
};

export default DetailField;
