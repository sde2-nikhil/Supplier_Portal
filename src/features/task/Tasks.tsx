import PageHeader from "@/components/common/PageHeader";
import ErrorState from "@/components/common/ErrorState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import TasksSkeleton from "@/features/task/components/TasksSkeleton";
import TaskList from "@/features/task/components/TaskList";
import { tasksService } from "@/features/task/tasks.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { cn } from "@/utils/cn";
import { type FC } from "react";
import { ClipboardIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import type { TaskItem } from "@/features/task/types";
import { useNavigate } from "react-router-dom";
import {
  getInvoiceDetailsPath,
  getPurchaseOrderDetailsPath,
  getRfqDetailsPath,
} from "@/utils/routes";

const ERROR_MESSAGE =
  "We couldn't load your tasks. Check your connection and try again.";

const Tasks: FC = () => {
  const { state, retry } = useAsyncData(tasksService.getTasks, ERROR_MESSAGE);
  const navigate = useNavigate();

  const handleAttentionAction = async (item: TaskItem) => {
    if (item.kind === "quote" && item.referenceId) {
      navigate(getRfqDetailsPath(item.referenceId), { viewTransition: true });
      return;
    }

    if (item.kind === "order" && item.referenceId) {
      navigate(getPurchaseOrderDetailsPath(item.referenceId), {
        viewTransition: true,
      });
      return;
    }

    if (item.kind === "invoice" && item.referenceId) {
      navigate(getInvoiceDetailsPath(item.referenceId), {
        viewTransition: true,
      });
      return;
    }

    navigate(item.to, { viewTransition: true });
  };

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>My tasks · Supplier Portal</title>

      <PageHeader
        eyebrow="Your workspace"
        title="My tasks"
        description="A clear view of everything waiting for your action."
      />

      {state.status === "loading" && <TasksSkeleton />}
      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}
      {state.status === "success" &&
        (state.data.length === 0 ? (
          <EmptyState
            icon={ClipboardIcon}
            title="No tasks found"
            description="You're all caught up. There are no tasks waiting for your action."
          />
        ) : (
          <TaskList tasks={state.data} onAction={handleAttentionAction} />
        ))}
    </div>
  );
};

export default Tasks;
