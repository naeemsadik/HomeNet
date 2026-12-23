import { useEffect, useRef } from "react";

export type GuideVideoPlayerProps = {
  /** From playerUrl(): already checked to be a Facebook or YouTube player. */
  src: string;
  title: string;
  /** The player has loaded, or given up: stop showing the spinner. */
  onSettled?: () => void;
};

/**
 * The platform's own player, on the website. Mounted only after the reader
 * presses play. The app has its own file (GuideVideoPlayer.native.tsx), so the
 * web view library stays out of the website's bundle.
 */
export function GuideVideoPlayer({ src, title, onSettled }: GuideVideoPlayerProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  // The play button that had focus is gone; keep a keyboard reader in place.
  useEffect(() => frame.current?.focus({ preventScroll: true }), []);

  return (
    <iframe
      ref={frame}
      title={title}
      src={src}
      onLoad={onSettled}
      width="100%"
      height="100%"
      style={{ border: "none", overflow: "hidden", display: "block" }}
      scrolling="no"
      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
      allowFullScreen
    />
  );
}
