import RecordSectionCard from "@/components/record/RecordSectionCard";
import ButtonLink from "@/components/ui/ButtonLink";
import { ArrowLeftIcon, LockIcon } from "@/components/ui/icons";
import { type FC } from "react";

interface RecordLockedStateProps {
  title: string;
  reason: string;
  backTo: string;
  backLabel: string;
}

const RecordLockedState: FC<RecordLockedStateProps> = ({
  title,
  reason,
  backTo,
  backLabel,
}) => {
  return (
    <RecordSectionCard title={title}>
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-hover">
          <LockIcon aria-hidden="true" className="size-5 text-foreground" />
        </span>
        <p className="max-w-md text-sm text-secondary-text">{reason}</p>
        <ButtonLink to={backTo} variant="secondary" viewTransition>
          <ArrowLeftIcon className="size-4" />
          {backLabel}
        </ButtonLink>
      </div>
    </RecordSectionCard>
  );
};

export default RecordLockedState;
