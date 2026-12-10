import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import type { RecordFact } from "@/components/record/types";
import { SUPPORT_LIMITS } from "@/features/support/constants";
import type { SupportTicket } from "@/features/support/types";
import {
  categoryLabel,
  getRelatedLink,
  priorityLabel,
} from "@/features/support/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC } from "react";
import { Link } from "react-router-dom";

const SupportTicketFactsCard: FC<{ record: SupportTicket; delay?: number }> = ({
  record,
  delay,
}) => {
  const link = getRelatedLink(record);

  const items: RecordFact[] = [
    { label: "Ticket", value: record.id },
    { label: "Priority", value: priorityLabel(record.priority) },
    { label: "Category", value: categoryLabel(record.category) },
    { label: "Assigned to", value: record.assignedTeam },
    {
      label: "Related document",
      wide: true,
      value:
        record.relatedDocument && link ? (
          <Link
            to={link}
            viewTransition
            className="font-medium underline underline-offset-2 hover:text-secondary-text"
          >
            {record.relatedDocument}
          </Link>
        ) : (
          record.relatedDocument
        ),
    },
    { label: "Raised", value: formatIstDateTime(record.createdAt), wide: true },
    {
      label: "Last updated",
      value: formatIstDateTime(record.lastUpdated),
      wide: true,
    },
    ...(record.reopenCount > 0
      ? [
          {
            label: "Reopened",
            value: `${record.reopenCount} of ${SUPPORT_LIMITS.maxReopens} times`,
          },
        ]
      : []),
  ];

  return (
    <RecordSectionCard title="Ticket details" delay={delay}>
      <RecordFacts items={items} />
    </RecordSectionCard>
  );
};

export default SupportTicketFactsCard;
