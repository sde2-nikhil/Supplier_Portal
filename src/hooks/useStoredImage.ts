import { storageService } from "@/services/storage.service";
import { isImageDataUrl } from "@/utils/image.utils";
import { useCallback, useMemo, useSyncExternalStore } from "react";

interface StoredImage {
  dataUrl: string;
  updatedAt: string;
}

const parse = (raw: string | null): StoredImage | null => {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === "object" &&
      value !== null &&
      isImageDataUrl((value as StoredImage).dataUrl)
    ) {
      return value as StoredImage;
    }
  } catch {
    /* corrupted entry → treat as no image */
  }
  return null;
};

const noop = () => () => {};

export const useStoredImage = (key: string | null) => {
  const subscribe = useCallback(
    (onChange: () => void) =>
      key ? storageService.subscribe(key, onChange) : noop(),
    [key],
  );
  const raw = useSyncExternalStore(
    subscribe,
    () => (key ? storageService.getString(key) : null),
    () => null,
  );

  const image = useMemo(() => parse(raw), [raw]);

  const save = useCallback(
    (dataUrl: string): boolean => {
      if (!key || !isImageDataUrl(dataUrl)) return false;
      return storageService.set<StoredImage>(key, {
        dataUrl,
        updatedAt: new Date().toISOString(),
      });
    },
    [key],
  );

  const remove = useCallback(() => {
    if (key) storageService.remove(key);
  }, [key]);

  return {
    src: image?.dataUrl ?? null,
    updatedAt: image?.updatedAt ?? null,
    save,
    remove,
  };
};
