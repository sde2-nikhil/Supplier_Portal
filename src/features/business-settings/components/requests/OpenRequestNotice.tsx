import { ArrowRightIcon } from "@/assets/icons/icons";
import RecordCallout from "@/components/record/RecordCallout";
import {
  getRequestStatusMeta,
  getRequestStatusNote,
} from "@/features/business-settings/requestUtils";
import type { BusinessRequest } from "@/features/business-settings/types";
import { getBusinessRequestPath } from "@/utils/routes";
import { type FC } from "react";
import { Link } from "react-router-dom";

const OpenRequestNotice: FC<{
  request: BusinessRequest;
  className?: string;
}> = ({ request, className }) => {
  const meta = getRequestStatusMeta(request);
  const needsReply = request.status === "info_requested";

  return (
    <RecordCallout
      tone={needsReply ? "danger" : "info"}
      title={`${request.title} — ${meta.label.toLowerCase()}`}
      meta={`${request.id}${getRequestStatusNote(request) ? ` · ${getRequestStatusNote(request)}` : ""}`}
      className={className}
    >
      <Link
        to={getBusinessRequestPath(request.id)}
        viewTransition
        className="group inline-flex items-center gap-1.5 font-medium underline-offset-2 hover:underline focus-visible:underline"
      >
        {needsReply ? "Reply to ARB" : "View request"}
        <ArrowRightIcon
          aria-hidden="true"
          className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </Link>
    </RecordCallout>
  );
};

export default OpenRequestNotice;
