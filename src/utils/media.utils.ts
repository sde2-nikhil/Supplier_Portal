import type {
  EmbedMedia,
  ResolvedMedia,
  VideoType,
} from "@/types/media.utils.types";

const INVALID: ResolvedMedia = { kind: "invalid" };
const YOUTUBE_ID = /^[\w-]{11}$/;

const parseUrl = (value: string): URL | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed, window.location.href);
  } catch {
    return null;
  }
};

const isHttp = (url: URL) =>
  url.protocol === "https:" || url.protocol === "http:";

const youtubeIdFromUrl = (url: URL): string | null => {
  if (!isHttp(url)) return null;
  const host = url.hostname.replace(/^www\./, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    id = url.pathname.slice(1).split("/")[0] || null;
  } else if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "music.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    id =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : (url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?]+)/)?.[1] ??
          null);
  }

  return id && YOUTUBE_ID.test(id) ? id : null;
};

export const getYouTubeId = (src: string): string | null => {
  const url = parseUrl(src);
  return url ? youtubeIdFromUrl(url) : null;
};

const parseTimestamp = (value: string | null): number => {
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value);
  const m = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!m) return 0;
  return (
    (Number(m[1]) || 0) * 3600 + (Number(m[2]) || 0) * 60 + (Number(m[3]) || 0)
  );
};

const vimeoFromUrl = (url: URL) => {
  if (!isHttp(url)) return null;
  const host = url.hostname.replace(/^www\./, "");
  if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;

  const m = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?/i);
  if (!m) return null;
  return { id: m[1], hash: m[2] ?? url.searchParams.get("h") };
};

export const resolveMedia = (
  src: string,
  type: VideoType = "auto",
): ResolvedMedia => {
  const url = parseUrl(src);
  if (!url) return INVALID;

  const youtubeId = youtubeIdFromUrl(url);
  const vimeo = vimeoFromUrl(url);

  if (type === "youtube" || (type === "auto" && youtubeId)) {
    if (!youtubeId) return INVALID;
    const embed = new URL(
      `https://www.youtube-nocookie.com/embed/${youtubeId}`,
    );
    embed.searchParams.set("rel", "0");
    embed.searchParams.set("playsinline", "1");
    embed.searchParams.set("modestbranding", "1");
    const start = parseTimestamp(
      url.searchParams.get("t") ?? url.searchParams.get("start"),
    );
    if (start > 0) embed.searchParams.set("start", String(start));

    return {
      kind: "youtube",
      id: youtubeId,
      embedUrl: embed.toString(),
      openUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
      thumbnail: `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`,
      thumbnailFallback: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    };
  }

  if (type === "vimeo" || (type === "auto" && vimeo)) {
    if (!vimeo) return INVALID;
    const embed = new URL(`https://player.vimeo.com/video/${vimeo.id}`);
    if (vimeo.hash) embed.searchParams.set("h", vimeo.hash);
    embed.searchParams.set("dnt", "1");
    return {
      kind: "vimeo",
      embedUrl: embed.toString(),
      openUrl: `https://vimeo.com/${vimeo.id}`,
    };
  }

  if (type === "embed") {
    return url.protocol === "https:"
      ? { kind: "embed", embedUrl: url.href, openUrl: url.href }
      : INVALID;
  }

  if (isHttp(url) || url.protocol === "blob:") {
    return { kind: "file", url: url.href };
  }

  return INVALID;
};

export const buildEmbedSrc = (
  media: EmbedMedia,
  opts: { autoplay: boolean; muted: boolean; loop: boolean },
): string => {
  if (media.kind === "embed") return media.embedUrl;

  const url = new URL(media.embedUrl);
  if (media.kind === "youtube") {
    url.searchParams.set("enablejsapi", "1");
    url.searchParams.set("origin", window.location.origin);
  }

  if (opts.autoplay) url.searchParams.set("autoplay", "1");
  if (opts.muted)
    url.searchParams.set(media.kind === "youtube" ? "mute" : "muted", "1");
  if (opts.loop) {
    url.searchParams.set("loop", "1");
    if (media.kind === "youtube") url.searchParams.set("playlist", media.id);
  }
  return url.toString();
};
