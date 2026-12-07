export interface NoticeLocationState {
  notice?: string;
}

export const readNotice = (state: unknown): string | null =>
  typeof state === "object" &&
  state !== null &&
  typeof (state as NoticeLocationState).notice === "string"
    ? (state as NoticeLocationState).notice!
    : null;
