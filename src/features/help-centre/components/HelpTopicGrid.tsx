import type { HelpTopic, HelpTopicId } from "@/features/help-centre/types";
import { useHelpRoutes } from "@/hooks/useHelpRoutes";
import { cn } from "@/utils/cn";
import { type FC } from "react";
import { Link } from "react-router-dom";

interface HelpTopicGridProps {
  topics: readonly HelpTopic[];
  counts: ReadonlyMap<HelpTopicId, number>;
  currentId?: HelpTopicId;
  compact?: boolean;
}

const HelpTopicGrid: FC<HelpTopicGridProps> = ({
  topics,
  counts,
  currentId,
  compact = false,
}) => {
  const help = useHelpRoutes();

  return (
    <nav aria-label="Help topics">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
        {topics.map((topic, index) => {
          const Icon = topic.icon;
          const count = counts.get(topic.id) ?? 0;
          const current = topic.id === currentId;

          return (
            <li
              key={topic.id}
              className="animate-fade-up"
              style={{ animationDelay: `${index * 35}ms` }}
            >
              <Link
                to={help.topic(topic.id)}
                viewTransition
                aria-current={current ? "page" : undefined}
                className={cn(
                  "group flex h-full min-w-0 gap-3 rounded-xl border p-3 text-left transition-[border-color,box-shadow,transform,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:p-4",
                  compact ? "items-center" : "flex-col",
                  current
                    ? "border-primary bg-hover shadow-sm"
                    : "border-border bg-surface hover:-translate-y-0.5 hover:border-foreground/40 hover:shadow-sm",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                    current
                      ? "bg-primary text-primary-foreground"
                      : "bg-hover text-foreground group-hover:bg-primary group-hover:text-primary-foreground",
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-5 text-foreground">
                    {topic.label}
                  </span>
                  {!compact && (
                    <span className="mt-1 hidden text-xs leading-4 text-secondary-text sm:block">
                      {topic.description}
                    </span>
                  )}
                  <span className="mt-1 block text-xs text-secondary-text">
                    {count} {count === 1 ? "guide" : "guides"}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default HelpTopicGrid;
