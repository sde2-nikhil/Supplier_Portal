import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "@/context/toast/toast.store";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

const NETWORK_TOAST_ID = "network-status";

const NetworkStatusToasts = () => {
  const online = useOnlineStatus();
  const { t } = useTranslation();
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      toast.warning(t("common.toast.offlineTitle"), {
        id: NETWORK_TOAST_ID,
        description: t("common.toast.offlineDescription"),
        duration: Infinity,
      });
    } else if (wasOffline.current) {
      wasOffline.current = false;
      toast.success(t("common.toast.onlineTitle"), {
        id: NETWORK_TOAST_ID,
        description: null,
      });
    }
  }, [online, t]);

  return null;
};

export default NetworkStatusToasts;
