import { PlayIcon } from "@/assets/icons/icons";
import { RATIO } from "@/constants/media";
import type { AspectRatio, VideoType } from "@/types/media.utils.types";
import { cn } from "@/utils/cn";
import { buildEmbedSrc, resolveMedia } from "@/utils/media.utils";
import { sanitizeUrl, WEB_PROTOCOLS } from "@/utils/sanitize.utils";
import { useEffect, useMemo, useRef, useState, type FC } from "react";

interface MediaPlayerProps {
  src: string;
  title?: string;
  poster?: string;
  type?: VideoType;
  aspectRatio?: AspectRatio;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  playLabel?: string;
  errorLabel?: string;
  openLabel?: string;
  className?: string;
}

const MediaPlayer: FC<MediaPlayerProps> = ({
  src,
  title = "Video",
  poster,
  type = "auto",
  aspectRatio = "video",
  controls = true,
  autoPlay = false,
  muted = false,
  loop = false,
  playLabel = "Play video",
  errorLabel = "This video can't be played right now.",
  openLabel = "Open in a new tab",
  className,
}) => {
  const media = useMemo(() => resolveMedia(src, type), [src, type]);

  const [clickedSrc, setClickedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [thumbFailedSrc, setThumbFailedSrc] = useState<string | null>(null);
  const [readySrc, setReadySrc] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const ready = readySrc === src;

  const framing =
    (media.kind === "youtube" ||
      media.kind === "vimeo" ||
      media.kind === "embed") &&
    (clickedSrc === src || autoPlay);

  useEffect(() => {
    if (!framing || ready) return;

    const done = () => setReadySrc(src);
    const timer = window.setTimeout(done, 4000); // never stay covered

    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;

      let data: unknown = event.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (typeof data !== "object" || data === null) return;

      const msg = data as { event?: string; info?: { playerState?: number } };
      const playing =
        media.kind === "youtube"
          ? (msg.event === "onStateChange" || msg.event === "infoDelivery") &&
            msg.info?.playerState === 1
          : media.kind === "vimeo"
            ? msg.event === "play" || msg.event === "playProgress"
            : false;

      if (playing) done();
    };

    window.addEventListener("message", onMessage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("message", onMessage);
    };
  }, [framing, ready, src, media.kind]);

  const failed = media.kind === "invalid" || failedSrc === src;
  const clicked = clickedSrc === src;

  const frame = cn(
    "relative isolate w-full overflow-hidden rounded-2xl border border-border shadow-sm",
    RATIO[aspectRatio],
    failed ? "bg-hover" : "bg-black",
    className,
  );

  if (failed) {
    const openUrl = sanitizeUrl(
      media.kind === "invalid"
        ? null
        : media.kind === "file"
          ? media.url
          : media.openUrl,
      { protocols: WEB_PROTOCOLS, allowRelative: false },
    );

    return (
      <div className={frame}>
        <div
          role="alert"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center"
        >
          <p className="text-sm text-secondary-text">{errorLabel}</p>
          {openUrl && (
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-foreground underline underline-offset-2"
            >
              {openLabel}
            </a>
          )}
        </div>
      </div>
    );
  }

  if (media.kind === "file") {
    return (
      <div className={frame}>
        <video
          key={media.url}
          src={media.url}
          title={title}
          poster={poster}
          controls={controls}
          autoPlay={autoPlay}
          muted={muted || autoPlay}
          loop={loop}
          playsInline
          preload="metadata"
          onError={() => setFailedSrc(src)}
          className="absolute inset-0 size-full object-contain"
        >
          Your browser does not support HTML5 video.
        </video>
      </div>
    );
  }

  const hasFacade =
    media.kind === "youtube" ||
    (Boolean(poster) && (media.kind === "vimeo" || media.kind === "embed"));

  const showFrame = !hasFacade || clicked || autoPlay;

  const thumb =
    poster ??
    (media.kind === "youtube"
      ? thumbFailedSrc === src
        ? media.thumbnailFallback
        : media.thumbnail
      : undefined);

  if (showFrame) {
    const cover = hasFacade && Boolean(thumb) && !ready;

    return (
      <div className={frame}>
        <iframe
          ref={iframeRef}
          key={src}
          src={buildEmbedSrc(media, {
            autoplay: clicked || autoPlay,
            muted: muted || (autoPlay && !clicked),
            loop,
          })}
          title={title}
          className="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={(event) => {
            const target = event.currentTarget.contentWindow;
            if (!target) return;

            if (media.kind === "youtube") {
              target.postMessage(
                JSON.stringify({
                  event: "listening",
                  id: 1,
                  channel: "widget",
                }),
                "*",
              );
              if (clicked) {
                target.postMessage(
                  JSON.stringify({
                    event: "command",
                    func: "playVideo",
                    args: [],
                  }),
                  "*",
                );
              }
            } else if (media.kind === "vimeo") {
              target.postMessage(
                JSON.stringify({ method: "addEventListener", value: "play" }),
                "*",
              );
              if (clicked) {
                target.postMessage(JSON.stringify({ method: "play" }), "*");
              }
            }
          }}
          sandbox={
            media.kind === "embed"
              ? "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
              : undefined
          }
        />

        {hasFacade && thumb && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none",
              cover ? "opacity-100" : "opacity-0",
            )}
          >
            <img src={thumb} alt="" className="size-full object-cover" />
            <span className="absolute inset-0 bg-black/10" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="size-10 animate-spin rounded-full border-[3px] border-white/30 border-t-white" />
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={frame}>
      <button
        type="button"
        onClick={() => setClickedSrc(src)}
        aria-label={`${playLabel}: ${title}`}
        className="group absolute inset-0 flex items-center justify-center focus-visible:outline-white focus-visible:-outline-offset-4"
      >
        {thumb && (
          <img
            src={thumb}
            alt=""
            loading="lazy"
            decoding="async"
            onLoad={(event) => {
              if (
                !poster &&
                media.kind === "youtube" &&
                event.currentTarget.naturalWidth <= 120
              ) {
                setThumbFailedSrc(src);
              }
            }}
            onError={() => {
              if (!poster && media.kind === "youtube") setThumbFailedSrc(src);
            }}
            className="absolute inset-0 size-full object-cover"
          />
        )}

        <span
          aria-hidden="true"
          className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/20 motion-reduce:transition-none"
        />
        <span
          aria-hidden="true"
          className="relative inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-black/60 text-white"
        >
          <PlayIcon fill="currentColor" stroke="none" className="size-9" />
        </span>
      </button>
    </div>
  );
};

export default MediaPlayer;
