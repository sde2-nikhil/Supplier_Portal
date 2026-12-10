import AnimatedHeight from "@/components/common/AnimatedHeight";
import { ArrowRightIcon, CloseIcon, PlusIcon } from "@/assets/icons/icons";
import HelpHighlight from "@/features/help-centre/components/HelpHighlight";
import { type FC } from "react";
import { Link } from "react-router-dom";
import { useHelpRoutes } from "@/hooks/useHelpRoutes";

interface HelpFaqItemProps {
  id: string;
  category: string;
  question: string;
  answer: string;
  expanded: boolean;
  onToggle: (id: string) => void;
  showGuideLink?: boolean;
  tokens?: readonly string[];
}

const HelpFaqItem: FC<HelpFaqItemProps> = ({
  id,
  category,
  question,
  answer,
  expanded,
  onToggle,
  showGuideLink = true,
  tokens,
}) => {
  const help = useHelpRoutes();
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
            <HelpHighlight text={question} tokens={tokens} />
          </span>
        </span>

        <span
          aria-hidden="true"
          className={`flex size-7 shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] duration-300 ${
            expanded
              ? "rotate-90 bg-primary text-primary-foreground"
              : "text-secondary-text group-hover:bg-hover group-hover:text-foreground"
          }`}
        >
          {expanded ? (
            <CloseIcon className="size-4" />
          ) : (
            <PlusIcon className="size-4" />
          )}
        </span>
      </button>

      <AnimatedHeight open={expanded}>
        <div
          id={answerId}
          role="region"
          aria-labelledby={questionId}
          className="pb-5 text-sm leading-6 text-secondary-text"
        >
          <p>
            <HelpHighlight text={answer} tokens={tokens} />
          </p>
          {showGuideLink && (
            <Link
              to={help.article(id)}
              viewTransition
              className="group/link mt-3 inline-flex items-center gap-1.5 font-medium text-foreground hover:underline"
            >
              Read the full guide
              <ArrowRightIcon
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
              />
            </Link>
          )}
        </div>
      </AnimatedHeight>
    </article>
  );
};

export default HelpFaqItem;
