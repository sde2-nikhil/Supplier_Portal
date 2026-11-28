import AnimatedHeight from "@/components/common/AnimatedHeight";
import { CloseIcon, PlusIcon } from "@/components/ui/icons";
import { type FC } from "react";

interface HelpFaqItemProps {
  id: string;
  category: string;
  question: string;
  answer: string;
  expanded: boolean;
  onToggle: (id: string) => void;
}

const HelpFaqItem: FC<HelpFaqItemProps> = ({
  id,
  category,
  question,
  answer,
  expanded,
  onToggle,
}) => {
  const questionId = `help-question-${id}`;
  const answerId = `help-answer-${id}`;

  return (
    <article className="border-t border-border">
      <button
        id={questionId}
        type="button"
        aria-expanded={expanded}
        aria-controls={answerId}
        onClick={() => onToggle(id)}
        className="group flex min-h-18 w-full items-center justify-between gap-4 py-4 text-left"
      >
        <span className="min-w-0">
          <span
            className={`block text-xs transition-colors group-hover:text-foreground ${
              expanded ? "text-foreground" : "text-secondary-text"
            }`}
          >
            {category}
          </span>
          <span className="mt-1 block wrap-break-word text-sm font-medium text-foreground group-hover:underline sm:text-base">
            {question}
          </span>
        </span>

        {expanded ? (
          <CloseIcon className="size-4 shrink-0 text-foreground transition-colors" />
        ) : (
          <PlusIcon className="size-4 shrink-0 text-secondary-text transition-colors group-hover:text-foreground" />
        )}
      </button>

      <AnimatedHeight open={expanded}>
        <div
          id={answerId}
          role="region"
          aria-labelledby={questionId}
          className="pb-5 text-sm leading-6 text-secondary-text"
        >
          {answer}
        </div>
      </AnimatedHeight>
    </article>
  );
};

export default HelpFaqItem;
