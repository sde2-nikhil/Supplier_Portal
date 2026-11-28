import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { PlusIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { NOT_PROVIDED } from "@/features/business-settings/constants";
import type { TeamMember } from "@/features/business-settings/types";
import { type FC } from "react";

interface TeamMembersSectionProps {
  companyName: string;
  contactName: string;
  roleLabel: string;
  onInvite: () => void;
  onManage: (member: TeamMember) => void;
}

const TeamMembersSection: FC<TeamMembersSectionProps> = ({
  companyName,
  contactName,
  roleLabel,
  onInvite,
  onManage,
}) => {
  const members: TeamMember[] = [
    {
      id: "current-user",
      name: contactName,
      email: NOT_PROVIDED,
      role: roleLabel,
      isCurrentUser: true,
    },
    {
      id: "finance-team",
      name: "Finance team",
      email: "finance@example.com",
      role: "Finance user",
      isCurrentUser: false,
      status: "active",
    },
  ];

  const columns: readonly [
    ResponsiveColumn<TeamMember>,
    ...ResponsiveColumn<TeamMember>[],
  ] = [
    {
      key: "member",
      header: "Member",
      render: (member) => (
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{member.name}</p>
          <p className="mt-1 wrap-break-word text-xs text-secondary-text">
            {member.email}
          </p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (member) => member.role,
    },
    {
      key: "status",
      header: "Status",
      render: () => (
        <Badge dot tone="success">
          Active
        </Badge>
      ),
    },
  ];

  return (
    <Panel className="overflow-visible!">
      <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground">Your team</h2>
          <p className="mt-1 wrap-break-word text-sm text-secondary-text">
            Access applies only to {companyName}.
          </p>
        </div>

        <Button
          className="self-start sm:self-center"
          onClick={onInvite}
          variant="primary"
        >
          <PlusIcon className="size-4" />
          Invite member
        </Button>
      </div>

      <ResponsiveDataTable
        ariaLabel="Business team members"
        columns={columns}
        getRowKey={(member) => member.id}
        renderAction={(member) =>
          member.isCurrentUser ? (
            <span className="inline-flex w-24 shrink-0 items-center justify-start text-left text-sm text-secondary-text">
              You
            </span>
          ) : (
            <Button
              className="w-24 shrink-0 justify-start text-left"
              onClick={() => onManage(member)}
              variant="secondary"
            >
              Manage
            </Button>
          )
        }
        rows={members}
      />
    </Panel>
  );
};

export default TeamMembersSection;
