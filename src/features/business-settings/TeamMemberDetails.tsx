import { UserIcon } from "@/assets/icons/icons";
import Arrow from "@/components/icons/Arrow";
import RecordActivityCard from "@/components/record/RecordActivityCard";
import RecordFacts from "@/components/record/RecordFacts";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import RecordStateView from "@/components/record/RecordStateView";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import type { RecordTone } from "@/components/record/types";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import MemberAccessForm from "@/features/business-settings/components/forms/MemberAccessForm";
import {
  MEMBER_STATUS_BADGE,
  REQUEST_ACTOR_LABELS,
} from "@/features/business-settings/requestConstants";
import type { TeamMember } from "@/features/business-settings/types";
import { useTeamMemberDetails } from "@/hooks/useTeamMemberDetails";
import { formatDate } from "@/utils/format.utils";
import {
  getBusinessRequestCreatePath,
  getSettingsTabPath,
} from "@/utils/routes";
import { useState, type FC } from "react";
import { useParams } from "react-router-dom";

const BACK_TO = getSettingsTabPath("team-members");
const BACK_LABEL = "Back to team members";

const HERO: Record<
  TeamMember["status"],
  { tone: RecordTone; headline: string; description: string }
> = {
  active: {
    tone: "success",
    headline: "Active member",
    description: "They can sign in and work within their role.",
  },
  suspended: {
    tone: "warning",
    headline: "Access suspended",
    description:
      "They can't sign in until you restore access. Their history is kept.",
  },
  revoked: {
    tone: "neutral",
    headline: "Access revoked",
    description:
      "They no longer have access to this business. Invite them again if they come back.",
  },
};

const TeamMemberDetails: FC = () => {
  const { memberId } = useParams();
  const { state, retry, refresh, apply } = useTeamMemberDetails(memberId);
  const [notice, setNotice] = useState<string | null>(null);

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Team member"
        id={memberId}
        icon={UserIcon}
        backTo={BACK_TO}
        backLabel={BACK_LABEL}
        onRetry={retry}
      />
    );
  }

  const member = state.record;
  const hero = member.isCurrentUser
    ? {
        tone: "neutral" as const,
        headline: "This is you",
        description:
          "Ask another administrator if your own role or access needs to change.",
      }
    : HERO[member.status];

  return (
    <RecordPage>
      <title>{`${member.name} · Team · Supplier Portal`}</title>

      <RecordPageHeader
        eyebrow="Team member"
        title={member.name}
        reference={member.email || "Signed in with mobile"}
        backTo={BACK_TO}
        backLabel={BACK_LABEL}
        meta={
          <>
            <Badge dot tone={MEMBER_STATUS_BADGE[member.status].tone}>
              {MEMBER_STATUS_BADGE[member.status].label}
            </Badge>
            <Badge>{member.role}</Badge>
          </>
        }
      />

      <RecordFeedback notice={notice} error={null} onReload={refresh} />

      <RecordStatusHero
        tone={hero.tone}
        headline={hero.headline}
        description={hero.description}
        actions={
          member.status === "revoked" && (
            <ButtonLink
              to={getBusinessRequestCreatePath("invite")}
              viewTransition
              className="group"
            >
              Invite again
              <Arrow />
            </ButtonLink>
          )
        }
      >
        {member.statusNote && member.status !== "active" && (
          <RecordHeroNote
            tone={member.status === "revoked" ? "lock" : "default"}
          >
            {member.statusNote}
          </RecordHeroNote>
        )}
      </RecordStatusHero>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          {!member.isCurrentUser && member.status !== "revoked" ? (
            <MemberAccessForm
              key={member.revision}
              member={member}
              onStale={refresh}
              onSaved={(saved, message) => {
                apply(saved);
                setNotice(message);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          ) : (
            <RecordSectionCard title="Role and access" delay={1}>
              <p className="text-sm text-secondary-text">
                {member.isCurrentUser
                  ? "You can't change your own access."
                  : "Revoked access can't be edited."}
              </p>
            </RecordSectionCard>
          )}
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          <RecordSectionCard title="Details" delay={1}>
            <RecordFacts
              className="sm:grid-cols-1"
              items={[
                { label: "Email", value: member.email },
                { label: "Role", value: member.role },
                { label: "Joined", value: formatDate(member.joinedAt) },
              ]}
            />
          </RecordSectionCard>
          <RecordActivityCard
            entries={member.activity}
            actorLabels={REQUEST_ACTOR_LABELS}
            ariaLabel={`Activity for ${member.name}`}
            delay={2}
          />
        </div>
      </div>
    </RecordPage>
  );
};

export default TeamMemberDetails;
