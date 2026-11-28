import { STORAGE_KEYS } from "@/constants/storage.keys";
import { storageService } from "@/services/storage.service";

export const toError = (value: unknown): Error => {
  if (value instanceof Error) return value;
  if (typeof value === "string") return new Error(value);
  try {
    return new Error(JSON.stringify(value));
  } catch {
    return new Error("Unknown error");
  }
};

export const isChunkLoadError = (error: unknown): boolean => {
  const message = toError(error).message;
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading chunk [\w-]+ failed|ChunkLoadError/i.test(
    message,
  );
};

export const reloadOnce = (): boolean => {
  //   const last = storageService.get<number>(
  //     STORAGE_KEYS.chunkReload,
  //     (v): v is number => typeof v === "number",
  //   );
  //   if (last !== null && Date.now() - last < 10_000) return false;
  //   sessionStore.setItem(STORAGE_KEYS.chunkReload, Date.now(), { ttlMs: 10_000 });
  //   window.location.reload();
  //   return true;
};
