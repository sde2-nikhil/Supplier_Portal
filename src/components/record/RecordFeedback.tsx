import PageNotice from "@/components/common/PageNotice";
import type { RecordError } from "@/components/record/types";
import Alert from "@/components/ui/Alert";
import { CheckCircleIcon } from "@/components/ui/icons";
import { type FC } from "react";

interface RecordFeedbackProps {
  notice: string | null;
  error: RecordError | null;
  onReload: () => void;
}

const RecordFeedback: FC<RecordFeedbackProps> = ({
  notice,
  error,
  onReload,
}) => {
  return (
    <>
      {notice && (
        <PageNotice
          tone="success"
          icon={CheckCircleIcon}
          className="animate-fade-up"
        >
          <span role="status">{notice}</span>
        </PageNotice>
      )}
      {error && (
        <Alert className="animate-fade-up">
          {error.message}
          {error.stale && (
            <button
              type="button"
              onClick={onReload}
              className="ml-2 font-medium underline"
            >
              Reload
            </button>
          )}
        </Alert>
      )}
    </>
  );
};

export default RecordFeedback;
