import {
  ArrowUpRightIcon,
  CheckCircleIcon,
  ChevronRightIcon,
} from "@/components/ui/icons";
import {
  ICONS,
  WORKSPACE_ITEMS,
  WORKSPACE_TITLE,
} from "@/features/landing/constants";
import { cn } from "@/utils/cn";
import { type FC } from "react";

const WorkspacePreview: FC = () => {
  return (
    <section
      aria-labelledby="workspace-heading"
      className="w-full rounded-2xl border border-border bg-background p-3 shadow-sm sm:p-5"
    >
      <h2
        id="workspace-heading"
        className="px-1 pb-3 pt-1 text-xs font-semibold uppercase tracking-[0.2em] text-secondary-text"
      >
        {WORKSPACE_TITLE}
      </h2>

      <ul className="grid gap-3 md:grid-cols-2">
        {WORKSPACE_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <li
              key={item.id}
              className={cn(
                "flex min-w-0 items-center gap-3 rounded-xl border border-border bg-surface p-4",
                !item.wide && "md:flex-col md:items-start md:gap-2",
                item.wide && "md:col-span-2",
              )}
            >
              <Icon className="size-5 shrink-0 text-foreground" />

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-secondary-text">
                  {item.description}
                </p>
              </div>

              {item.trailing === "check" ? (
                <CheckCircleIcon className="size-5 shrink-0 text-foreground" />
              ) : (
                <>
                  <ChevronRightIcon className="size-4 shrink-0 text-secondary-text md:hidden" />
                  {item.trailing === "link" && (
                    <ArrowUpRightIcon className="hidden size-4 shrink-0 text-secondary-text md:block" />
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default WorkspacePreview;
