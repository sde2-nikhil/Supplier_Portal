import ActionListItem, { ActionList } from "@/components/common/ActionListItem";
import EmptyState from "@/components/common/EmptyState";
import { CheckCircleIcon, ClipboardIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { APP_ROUTES } from "@/constants/routes";
import type { TaskItem } from "@/features/task/types";
import { type FC } from "react";

interface TaskListProps {
  tasks: TaskItem[];
  onAction?: (item: TaskItem) => void;
}

const TaskList: FC<TaskListProps> = ({ tasks, onAction }) => {
  if (tasks.length === 0) {
    return (
      <Panel>
        <EmptyState
          icon={CheckCircleIcon}
          title="You're all caught up"
          description="Nothing is waiting for your action right now."
          action={{ label: "Back to overview", to: APP_ROUTES.overview }}
        />
      </Panel>
    );
  }

  return (
    <Panel>
      <h2 className="sr-only">
        {tasks.length} {tasks.length === 1 ? "task" : "tasks"} waiting for your
        action
      </h2>
      <ActionList>
        {tasks.map((task) => (
          <ActionListItem
            key={task.id}
            icon={ClipboardIcon}
            title={task.title}
            subtitle={task.subtitle}
            action={{ label: task.actionLabel }}
            onAction={() => onAction?.(task)}
            tone={task.urgent ? "danger" : "default"}
          />
        ))}
      </ActionList>
    </Panel>
  );
};

export default TaskList;
