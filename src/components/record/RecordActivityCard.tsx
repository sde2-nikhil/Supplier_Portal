import Timeline from "@/components/common/Timeline";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import type { RecordActivityEntry } from "@/components/record/types";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { useMemo, type FC } from "react";

interface RecordActivityCardProps {
  entries: readonly RecordActivityEntry[];
  actorLabels: Readonly<Record<string, string>>;
  ariaLabel: string;
  title?: string;
  delay?: number;
}

const RecordActivityCard: FC<RecordActivityCardProps> = ({
  entries,
  actorLabels,
  ariaLabel,
  title = "Activity",
  delay,
}) => {
  const items = useMemo(
    () =>
      [...entries]
        .sort((a, b) => b.at.localeCompare(a.at))
        .map((entry) => ({
          id: entry.id,
          title: entry.title,
          description: entry.description,
          note: `${actorLabels[entry.actor] ?? entry.actor} · ${formatIstDateTime(entry.at)}`,
          completed: true,
        })),
    [entries, actorLabels],
  );

  return (
    <RecordSectionCard title={title} delay={delay}>
      {items.length > 0 ? (
        <Timeline items={items} ariaLabel={ariaLabel} />
      ) : (
        <p className="text-sm text-secondary-text">No activity yet.</p>
      )}
    </RecordSectionCard>
  );
};

export default RecordActivityCard;
