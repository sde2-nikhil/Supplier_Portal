import AttachmentList from "@/components/common/AttachmentList";
import DownloadButton from "@/components/common/DownloadButton";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import type { ShipmentView } from "@/features/shipment/types";
import {
  downloadShipmentAsn,
  downloadShipmentDocument,
} from "@/features/shipment/utils";
import { type FC } from "react";

interface ShipmentDocumentsCardProps {
  view: ShipmentView;
  delay?: number;
}

const ShipmentDocumentsCard: FC<ShipmentDocumentsCardProps> = ({
  view,
  delay,
}) => {
  const intl = view.lane === "international";
  const download = (file: Parameters<typeof downloadShipmentDocument>[1]) =>
    downloadShipmentDocument(view, file);

  return (
    <RecordSectionCard
      title="Documents"
      delay={delay}
      actions={
        <DownloadButton
          label="Shipment notice"
          onDownload={() => downloadShipmentAsn(view)}
        />
      }
    >
      <div className="space-y-5">
        <div>
          <h3 className="text-xs font-medium text-secondary-text">
            {intl ? "Packing list" : "Delivery challan / packing list"}
          </h3>
          <AttachmentList
            className="mt-2"
            files={view.shipment.documents}
            onDownload={download}
            emptyText="No documents attached."
          />
        </div>
        {intl && (
          <div>
            <h3 className="text-xs font-medium text-secondary-text">
              Commercial invoice & certificate of origin
            </h3>
            <AttachmentList
              className="mt-2"
              files={view.logistics.tradeDocuments}
              onDownload={download}
              emptyText="No trade documents attached."
            />
          </div>
        )}
      </div>
    </RecordSectionCard>
  );
};

export default ShipmentDocumentsCard;
