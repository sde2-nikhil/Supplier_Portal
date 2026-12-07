import { AlertIcon, LockIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface RecordHeroNoteProps {
  tone?: "default" | "lock" | "danger";
  children: ReactNode;
}

const RecordHeroNote: FC<RecordHeroNoteProps> = ({
  tone = "default",
  children,
}) => {
  const Icon =
    tone === "lock" ? LockIcon : tone === "danger" ? AlertIcon : null;

  return (
    <p
      role={tone === "danger" ? "alert" : undefined}
      className={cn(
        "mt-2 flex items-start gap-1.5 text-sm",
        tone === "danger" ? "text-danger" : "text-foreground",
      )}
    >
      {Icon && <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
      <span>{children}</span>
    </p>
  );
};

export default RecordHeroNote;
