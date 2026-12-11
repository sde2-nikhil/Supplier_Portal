import { ArrowRightIcon } from "@/assets/icons/icons";
import AttachmentList from "@/components/common/AttachmentList";
import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import {
  ADDRESS_USAGE_LABELS,
  ROLE_DESCRIPTIONS,
} from "@/features/business-settings/requestConstants";
import type { BusinessRequest } from "@/features/business-settings/types";
import {
  formatAddress,
  getProfileChanges,
} from "@/features/business-settings/requestUtils";
import { downloadSupportDocument } from "@/features/support/utils";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format.utils";
import { type FC, type ReactNode } from "react";

const Empty = () => <span className="text-secondary-text">—</span>;

const RequestChangeCard: FC<{ record: BusinessRequest; delay?: number }> = ({
  record,
  delay,
}) => {
  switch (record.kind) {
    case "profile": {
      const rows = getProfileChanges(record.data.current, record.data.proposed);
      return (
        <RecordSectionCard
          title="What you asked to change"
          description="Only highlighted rows change when ARB approves."
          delay={delay}
          bodyClassName="p-0"
        >
          <ul className="divide-y divide-border">
            {rows.map((row) => (
              <li
                key={row.label}
                className={cn(
                  "grid gap-2 px-5 py-3 text-sm transition-colors sm:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1fr)] sm:items-center",
                  row.changed && "bg-hover/60",
                )}
              >
                <span className="flex items-center gap-2 font-medium text-foreground">
                  {row.label}
                  {row.changed && <Badge tone="info">Changed</Badge>}
                </span>
                <span
                  className={cn(
                    "wrap-break-word",
                    row.changed
                      ? "text-secondary-text line-through decoration-muted-text/60"
                      : "text-secondary-text",
                  )}
                >
                  {row.current || <Empty />}
                </span>
                <span
                  className={cn(
                    "wrap-break-word",
                    row.changed
                      ? "font-medium text-foreground"
                      : "text-secondary-text",
                  )}
                >
                  {row.changed ? row.proposed || <Empty /> : "No change"}
                </span>
              </li>
            ))}
          </ul>
          <div className="space-y-3 border-t border-border p-5">
            <RecordFacts
              items={[
                { label: "Reason", value: record.data.reason, wide: true },
              ]}
            />
            {record.data.documents.length > 0 && (
              <AttachmentList
                files={record.data.documents}
                onDownload={downloadSupportDocument}
              />
            )}
          </div>
        </RecordSectionCard>
      );
    }

    case "address": {
      const { previous, proposed } = record.data;
      const proposedBlock = (
        <>
          <p className="font-semibold">
            {proposed.label} · {ADDRESS_USAGE_LABELS[proposed.usage]}
          </p>
          <p className="mt-1 wrap-break-word">{formatAddress(proposed)}</p>
        </>
      );
      return (
        <RecordSectionCard
          title={
            record.data.action === "add" ? "New address" : "Address change"
          }
          delay={delay}
        >
          {previous ? (
            <BeforeAfter
              before={
                <>
                  <p className="font-semibold">
                    {previous.label} · {ADDRESS_USAGE_LABELS[previous.usage]}
                  </p>
                  <p className="mt-1 wrap-break-word">
                    {formatAddress(previous)}
                  </p>
                </>
              }
              after={proposedBlock}
            />
          ) : (
            <div className="rounded-xl border border-primary p-4 text-sm text-foreground shadow-sm">
              {proposedBlock}
            </div>
          )}
          <RecordFacts
            className="mt-5"
            items={[{ label: "Reason", value: record.data.reason, wide: true }]}
          />
        </RecordSectionCard>
      );
    }

    case "bank": {
      const { previous } = record.data;
      const newAccount = (
        <>
          <p className="font-semibold">
            {record.data.bankName} ···· {record.data.accountLast4}
          </p>
          <p className="mt-1">{record.data.beneficiaryName}</p>
          <p className="mt-1">
            {record.data.currency} · {record.data.routingReference}
          </p>
        </>
      );
      return (
        <RecordSectionCard
          title={
            record.data.action === "add"
              ? "New payment account"
              : "Replacement payment account"
          }
          delay={delay}
        >
          {previous ? (
            <BeforeAfter
              beforeLabel="Being replaced"
              before={
                <>
                  <p className="font-semibold">
                    {previous.bankName} ···· {previous.accountLast4}
                  </p>
                  <p className="mt-1">{previous.beneficiaryName}</p>
                  <p className="mt-1">{previous.currency}</p>
                </>
              }
              after={newAccount}
            />
          ) : (
            <div className="rounded-xl border border-primary p-4 text-sm text-foreground shadow-sm">
              {newAccount}
            </div>
          )}
          <RecordFacts
            className="mt-5"
            items={[
              { label: "Reason", value: record.data.reason, wide: true },
              {
                label: "Account verified",
                value: record.verifiedAt
                  ? formatDate(record.verifiedAt)
                  : "Not yet",
              },
              {
                label: "Primary account",
                value: record.data.makePrimary
                  ? "Yes — ARB pays here by default"
                  : "No — added next to your primary account",
              },
            ]}
          />
          {record.data.documents.length > 0 && (
            <AttachmentList
              className="mt-4"
              files={record.data.documents}
              onDownload={downloadSupportDocument}
            />
          )}
        </RecordSectionCard>
      );
    }
    case "invite":
      return (
        <RecordSectionCard title="Invitation" delay={delay}>
          <RecordFacts
            items={[
              { label: "Name", value: record.data.name },
              { label: "Email", value: record.data.email },
              {
                label: "Role",
                value: (
                  <>
                    {record.data.role}
                    <span className="block text-xs text-secondary-text">
                      {ROLE_DESCRIPTIONS[record.data.role]}
                    </span>
                  </>
                ),
              },
              { label: "Times sent", value: String(record.sendCount) },
              {
                label: "Personal note",
                value: record.data.message,
                wide: true,
              },
            ]}
          />
        </RecordSectionCard>
      );
  }
};

export default RequestChangeCard;

const BeforeAfter: FC<{
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
}> = ({ before, after, beforeLabel = "Current" }) => (
  <div className="grid items-stretch gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
    <div className="rounded-xl border border-border bg-hover/40 p-4">
      <p className="text-xs font-medium tracking-wide text-secondary-text uppercase">
        {beforeLabel}
      </p>
      <div className="mt-2 text-sm text-secondary-text">{before}</div>
    </div>
    <span
      aria-hidden="true"
      className="flex items-center justify-center text-secondary-text max-sm:rotate-90"
    >
      <ArrowRightIcon className="size-4" />
    </span>
    <div className="rounded-xl border border-primary bg-surface p-4 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-foreground uppercase">
        Requested
      </p>
      <div className="mt-2 text-sm text-foreground">{after}</div>
    </div>
  </div>
);
