import { getHighlightParts } from "@/features/help-centre/utils";
import { useMemo, type FC } from "react";

interface HelpHighlightProps {
  text: string;
  tokens?: readonly string[];
}

const NO_TOKENS: readonly string[] = [];

const HelpHighlight: FC<HelpHighlightProps> = ({
  text,
  tokens = NO_TOKENS,
}) => {
  const parts = useMemo(() => getHighlightParts(text, tokens), [text, tokens]);

  return (
    <>
      {parts.map((part, index) =>
        part.match ? (
          <mark
            key={index}
            className="rounded-sm bg-caution-surface px-0.5 text-foreground"
          >
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
};

export default HelpHighlight;
