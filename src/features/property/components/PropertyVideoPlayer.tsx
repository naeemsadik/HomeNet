import { useEffect, useRef } from "react";
import { colorTokens } from "@/theme";

export type PropertyVideoPlayerProps = {
  /** Tried in order until one plays (see videoSources). */
  sources: string[];
  poster?: string;
  /** Names the player for a screen reader. */
  label: string;
  /** False once the page is no longer on top: the video stops. */
  active: boolean;
  /** Every source failed. */
  onFailed: () => void;
};

/** Stops the sound and the download. The element can outlive its page, so removing it is not enough. */
function stop(video: HTMLVideoElement) {
  video.pause();
  video.load();
}

/**
 * The browser's own player. Nothing but the poster is fetched before the visitor presses play.
 * The app has its own file (PropertyVideoPlayer.native.tsx).
 */
export function PropertyVideoPlayer({ sources, poster, label, active, onFailed }: PropertyVideoPlayerProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!active) ref.current?.pause();
  }, [active]);

  useEffect(() => {
    const video = ref.current;
    return () => {
      if (video) stop(video);
    };
  }, []);

  return (
    <video
      ref={ref}
      aria-label={label}
      controls
      playsInline
      poster={poster}
      preload="none"
      style={{ width: "100%", height: "100%", display: "block", objectFit: "contain", backgroundColor: colorTokens.ink }}
    >
      {sources.map((src, index) => (
        <source key={src} onError={index === sources.length - 1 ? onFailed : undefined} src={src} />
      ))}
    </video>
  );
}
