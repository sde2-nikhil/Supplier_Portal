import { MailIcon, PlusIcon } from "@/assets/icons/icons";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import Panel from "@/components/ui/Panel";
import RequestStatusBadge from "@/features/business-settings/components/requests/RequestStatusBadge";
import { MEMBER_STATUS_BADGE } from "@/features/business-settings/requestConstants";
import {
  getCreateAvailability,
  getRequestStatusNote,
  isOpenRequest,
} from "@/features/business-settings/requestUtils";
import type {
  BusinessWorkspace,
  TeamMember,
} from "@/features/business-settings/types";
import { formatDate } from "@/utils/format.utils";
import {
  getBusinessRequestCreatePath,
  getBusinessRequestPath,
  getTeamMemberPath,
} from "@/utils/routes";
import { type FC } from "react";
import { Link } from "react-router-dom";

interface TeamMembersSectionProps {
  workspace: BusinessWorkspace;
  companyName: string;
}

const columns: readonly [
  ResponsiveColumn<TeamMember>,
  ...ResponsiveColumn<TeamMember>[],
] = [
  {
    key: "member",
    header: "Member",
    render: (member) => (
      <span className="block min-w-0">
        <span className="block font-semibold text-foreground">
          {member.name}
          {member.isCurrentUser && (
            <span className="ml-1 font-normal text-secondary-text">(you)</span>
          )}
        </span>
        <span className="mt-1 block wrap-break-word text-xs text-secondary-text">
          {member.email || "Signed in with your mobile number"}
        </span>
      </span>
    ),
  },
  { key: "role", header: "Role", render: (member) => member.role },
  {
    key: "status",
    header: "Status",
    render: (member) => (
      <Badge dot tone={MEMBER_STATUS_BADGE[member.status].tone}>
        {MEMBER_STATUS_BADGE[member.status].label}
      </Badge>
    ),
  },
  {
    key: "joined",
    header: "Joined",
    render: (member) => formatDate(member.joinedAt),
  },
];

const TeamMembersSection: FC<TeamMembersSectionProps> = ({
  workspace,
  companyName,
}) => {
  const availability = getCreateAvailability("invite", workspace);
  const invites = workspace.requests.filter(
    (request) =>
      request.kind === "invite" &&
      (isOpenRequest(request) ||
        request.status === "expired" ||
        (request.status === "rejected" && !request.resubmittedAs)),
  );
  const activeCount = workspace.members.filter(
    (member) => member.status === "active",
  ).length;

  return (
    <div className="space-y-6">
      <Panel className="overflow-visible!">
        <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-foreground">
                Your team
              </h2>
              <Badge className="tabular-nums">{activeCount} active</Badge>
            </div>
            <p className="mt-1 wrap-break-word text-sm text-secondary-text">
              Access applies only to {companyName}. Open a member to change
              their role or access.
            </p>
          </div>

          {availability.allowed ? (
            <ButtonLink
              to={getBusinessRequestCreatePath("invite")}
              viewTransition
              className="group self-start sm:self-center"
            >
              <PlusIcon className="size-4 transition-transform duration-200 group-hover:rotate-90" />
              Invite member
            </ButtonLink>
          ) : (
            <p className="max-w-xs text-xs text-secondary-text">
              {availability.reason}
            </p>
          )}
        </div>

        <ResponsiveDataTable
          ariaLabel="Business team members"
          columns={columns}
          rows={workspace.members}
          getRowKey={(member) => member.id}
          primaryLinkTo={(member) =>
            member.isCurrentUser ? null : getTeamMemberPath(member.id)
          }
          linkViewTransition
          showPagination={workspace.members.length > 10}
          renderAction={(member) =>
            member.isCurrentUser ? (
              <span className="inline-flex w-24 shrink-0 items-center text-sm text-secondary-text">
                You
              </span>
            ) : (
              <ButtonLink
                to={getTeamMemberPath(member.id)}
                variant="secondary"
                viewTransition
                className="w-24 shrink-0"
              >
                {member.status === "revoked" ? "View" : "Manage"}
              </ButtonLink>
            )
          }
        />
      </Panel>

      {invites.length > 0 && (
        <Panel className="p-5 sm:p-6">
          <h2 className="font-semibold text-foreground">Invitations</h2>
          <ul className="mt-4 divide-y divide-border">
            {invites.map((request) =>
              request.kind === "invite" ? (
                <li key={request.id} className="py-1">
                  <Link
                    to={getBusinessRequestPath(request.id)}
                    viewTransition
                    className="-mx-2 flex flex-wrap items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-foreground"
                  >
                    <MailIcon
                      aria-hidden="true"
                      className="size-4 shrink-0 text-secondary-text"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {request.data.name} · {request.data.role}
                      </span>
                      <span className="block truncate text-xs text-secondary-text">
                        {request.data.email}
                        {getRequestStatusNote(request) &&
                          ` · ${getRequestStatusNote(request)}`}
                      </span>
                    </span>
                    <RequestStatusBadge request={request} />
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        </Panel>
      )}
    </div>
  );
};

export default TeamMembersSection;
