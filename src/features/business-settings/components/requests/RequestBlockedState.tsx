import { ArrowLeftIcon, LockIcon } from "@/assets/icons/icons";
import Arrow from "@/components/icons/Arrow";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import ButtonLink from "@/components/ui/ButtonLink";
import { getBusinessRequestPath } from "@/utils/routes";
import { type FC } from "react";

interface RequestBlockedStateProps {
  title: string;
  reason: string;
  openRequestId?: string;
  backTo: string;
  backLabel: string;
}

const RequestBlockedState: FC<RequestBlockedStateProps> = ({
  title,
  reason,
  openRequestId,
  backTo,
  backLabel,
}) => (
  <RecordSectionCard title={title}>
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-hover motion-safe:animate-fade-up">
        <LockIcon aria-hidden="true" className="size-5 text-foreground" />
      </span>
      <p className="max-w-md text-sm text-secondary-text">{reason}</p>
      <div className="mt-1 flex flex-col gap-2 sm:flex-row">
        <ButtonLink to={backTo} variant="secondary" viewTransition>
          <ArrowLeftIcon className="size-4" />
          {backLabel}
        </ButtonLink>
        {openRequestId && (
          <ButtonLink
            to={getBusinessRequestPath(openRequestId)}
            viewTransition
            className="group"
          >
            Open {openRequestId}
            <Arrow />
          </ButtonLink>
        )}
      </div>
    </div>
  </RecordSectionCard>
);

export default RequestBlockedState;
