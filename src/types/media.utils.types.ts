export type VideoType = "auto" | "file" | "youtube" | "vimeo" | "embed";

export type EmbedMedia =
  | {
      kind: "youtube";
      id: string;
      embedUrl: string;
      openUrl: string;
      thumbnail: string;
      thumbnailFallback: string;
    }
  | { kind: "vimeo"; embedUrl: string; openUrl: string }
  | { kind: "embed"; embedUrl: string; openUrl: string };

export type ResolvedMedia =
  EmbedMedia | { kind: "file"; url: string } | { kind: "invalid" };

export type AspectRatio = "video" | "square";
