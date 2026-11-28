import PageHeader from "@/components/common/PageHeader";
import ButtonLink from "@/components/ui/ButtonLink";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import { getFirstName, getGreeting } from "@/utils/format.utils";
import { useState, type FC } from "react";

interface DashboardHeaderProps {
  name: string;
}

const DashboardHeader: FC<DashboardHeaderProps> = ({ name }) => {
  const [greeting] = useState(() => getGreeting());
  const firstName = getFirstName(name);

  return (
    <PageHeader
      eyebrow="Your supplier workspace"
      title={firstName ? `${greeting}, ${firstName}.` : `${greeting}.`}
      description="Here's what needs your attention today."
      actions={
        <ButtonLink to={APP_ROUTES.rfqs} variant="secondary" size="lg">
          View enquiries
          <ArrowUpRightIcon className="size-4" />
        </ButtonLink>
      }
    />
  );
};

export default DashboardHeader;
