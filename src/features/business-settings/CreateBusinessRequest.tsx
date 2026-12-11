import ErrorState from "@/components/common/ErrorState";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordDetailsSkeleton from "@/components/record/RecordDetailsSkeleton";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import RequestKindForm from "@/features/business-settings/components/forms/RequestKindForm";
import RequestBlockedState from "@/features/business-settings/components/requests/RequestBlockedState";
import { TAB_LABELS } from "@/features/business-settings/constants";
import {
  REQUEST_KIND_LABELS,
  REQUEST_KIND_OPTIONS,
  REQUEST_KIND_TAB,
} from "@/features/business-settings/requestConstants";
import { getCreateAvailability } from "@/features/business-settings/requestUtils";
import type {
  BusinessRequest,
  BusinessRequestKind,
} from "@/features/business-settings/types";
import { useBusinessContext } from "@/hooks/useBusinessContext";
import { useBusinessWorkspace } from "@/hooks/useBusinessWorkspace";
import { formatDate } from "@/utils/format.utils";
import {
  getBusinessRequestCreatePath,
  getBusinessRequestPath,
  getSettingsTabPath,
} from "@/utils/routes";
import { type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const isKind = (value: string | null): value is BusinessRequestKind =>
  REQUEST_KIND_OPTIONS.some((option) => option.value === value);

const TITLES: Record<BusinessRequestKind, { add: string; edit?: string }> = {
  profile: { add: "Update business details" },
  address: { add: "Add an address", edit: "Change an address" },
  bank: { add: "Add a bank account", edit: "Replace a bank account" },
  invite: { add: "Invite a team member" },
};

const successNotice = (request: BusinessRequest) =>
  request.kind === "invite"
    ? `Invitation created for ${request.data.email}. It's valid until ${formatDate(request.expiresAt)}.`
    : `Request submitted. ARB will decide by ${formatDate(request.reviewDueAt)}.`;

const CreateBusinessRequest: FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, retry, refresh } = useBusinessWorkspace();
  const workspace = state.status === "success" ? state.record : null;
  const business = useBusinessContext(workspace?.profileDetails);

  const kindParam = searchParams.get("kind");
  const kind = isKind(kindParam) ? kindParam : null;
  const targetId =
    kind === "address"
      ? searchParams.get("address")
      : kind === "bank"
        ? searchParams.get("account")
        : null;

  const backTo = getSettingsTabPath(kind ? REQUEST_KIND_TAB[kind] : "requests");
  const backLabel = `Back to ${TAB_LABELS[kind ? REQUEST_KIND_TAB[kind] : "requests"]}`;
  const title = kind
    ? ((targetId ? TITLES[kind].edit : undefined) ?? TITLES[kind].add)
    : "Start a change request";

  if (!business) return null;

  if (state.status === "error") {
    return (
      <RecordPage narrow>
        <ErrorState message={state.message} onRetry={retry} />
      </RecordPage>
    );
  }

  if (!workspace) {
    return (
      <RecordPage narrow>
        <RecordDetailsSkeleton label="Loading business settings" />
      </RecordPage>
    );
  }

  const header = (
    <RecordPageHeader
      eyebrow="Business settings"
      title={title}
      reference={kind ? REQUEST_KIND_LABELS[kind] : "New request"}
      meta={<span>{business.context.companyName}</span>}
      backTo={backTo}
      backLabel={backLabel}
    />
  );

  if (!kind) {
    return (
      <RecordPage narrow>
        <title>New change request · Supplier Portal</title>
        {header}
        <RecordSectionCard
          title="What do you want to change?"
          description="Pick one. Each request is reviewed and tracked on its own."
        >
          <RecordChoiceCards
            label="Request type"
            hideLabel
            value={"" as BusinessRequestKind}
            options={REQUEST_KIND_OPTIONS.map((option) => {
              const availability = getCreateAvailability(
                option.value,
                workspace,
              );
              return availability.allowed
                ? option
                : {
                    ...option,
                    description: availability.openRequestId
                      ? `Already in progress (${availability.openRequestId})`
                      : "Limit reached — open it to see why",
                  };
            })}
            onChange={(value) =>
              navigate(getBusinessRequestCreatePath(value), {
                viewTransition: true,
              })
            }
          />
        </RecordSectionCard>
      </RecordPage>
    );
  }

  const availability = getCreateAvailability(kind, workspace, targetId);

  return (
    <RecordPage narrow>
      <title>{`${title} · Supplier Portal`}</title>
      {header}

      {availability.allowed ? (
        <RequestKindForm
          key={`${kind}-${targetId ?? "new"}`}
          kind={kind}
          workspace={workspace}
          context={business.context}
          targetId={targetId}
          submitLabel={
            kind === "invite" ? "Send invitation" : "Submit for review"
          }
          send={(input, current) =>
            businessRequestsService.createRequest(input, current)
          }
          onDone={(request) =>
            navigate(getBusinessRequestPath(request.id), {
              replace: true,
              viewTransition: true,
              state: { notice: successNotice(request) },
            })
          }
          onCancel={() => navigate(backTo, { viewTransition: true })}
          onReload={refresh}
        />
      ) : (
        <RequestBlockedState
          title="You can't start this request yet"
          reason={availability.reason}
          openRequestId={availability.openRequestId}
          backTo={backTo}
          backLabel={backLabel}
        />
      )}
    </RecordPage>
  );
};

export default CreateBusinessRequest;
