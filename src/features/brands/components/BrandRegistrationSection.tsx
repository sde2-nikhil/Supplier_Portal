import type { FC, ReactNode } from "react";
import Panel from "@/components/ui/Panel";

interface BrandRegistrationSectionProps {
  title: string;
  description: string;
  children: ReactNode;
}

const BrandRegistrationSection: FC<BrandRegistrationSectionProps> = ({
  title,
  description,
  children,
}) => (
  <Panel className="p-5 sm:p-6">
    <fieldset className="min-w-0">
      <legend className="text-lg font-semibold text-foreground">{title}</legend>
      <p className="mt-1 text-sm text-secondary-text">{description}</p>
      <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">{children}</div>
    </fieldset>
  </Panel>
);

export default BrandRegistrationSection;
