import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import RecordDetailsSkeleton from "@/components/record/RecordDetailsSkeleton";
import RecordPage from "@/components/record/RecordPage";
import type { RecordDetailsState, RecordIcon } from "@/components/record/types";
import { type FC } from "react";

interface RecordStateViewProps {
  state: Exclude<RecordDetailsState<unknown>, { status: "success" }>;
  noun: string;
  id: string | undefined;
  icon: RecordIcon;
  backTo: string;
  backLabel: string;
  onRetry: () => void;
}

const RecordStateView: FC<RecordStateViewProps> = ({
  state,
  noun,
  id,
  icon,
  backTo,
  backLabel,
  onRetry,
}) => {
  return (
    <RecordPage>
      {state.status === "loading" && (
        <RecordDetailsSkeleton label={`Loading ${noun.toLowerCase()}`} />
      )}
      {state.status === "not_found" && (
        <>
          <title>{`${noun} not found · Supplier Portal`}</title>
          <EmptyState
            icon={icon}
            title={`${noun} not found`}
            description={`We couldn't find ${id ? `"${id}"` : `this ${noun.toLowerCase()}`}. It may have been removed or the link is incorrect.`}
            action={{ label: backLabel, to: backTo }}
          />
        </>
      )}
      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={onRetry} />
      )}
    </RecordPage>
  );
};

export default RecordStateView;
