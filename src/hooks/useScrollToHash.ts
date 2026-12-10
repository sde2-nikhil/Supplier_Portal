import { scrollToElement } from "@/utils/scroll.utils";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const useScrollToHash = (ready = true) => {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (!hash || !ready) return;
    const id = decodeURIComponent(hash.slice(1));
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target) scrollToElement(target);
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key, ready]);
};
