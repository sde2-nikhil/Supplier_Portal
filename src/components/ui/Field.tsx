import type { FC, ReactNode } from "react";

interface FieldProps {
  label: string;
  children: ReactNode;
}

const Field: FC<FieldProps> = ({ label, children }) => (
  <div className="min-w-0">
    <p className="text-xs text-secondary-text">{label}</p>
    <div className="mt-1 wrap-break-word text-sm text-foreground">
      {children}
    </div>
  </div>
);

export default Field;
