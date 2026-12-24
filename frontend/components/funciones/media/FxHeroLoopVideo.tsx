import { useCallback, useRef } from 'react';

type FullscreenVideoElement = HTMLVideoElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
  webkitEnterFullscreen?: () => void;
  msRequestFullscreen?: () => Promise<void> | void;
};

type Props = {
  webmSrc: string;
  mp4Src: string;
  poster: string;
  alt: string;
  caption: string;
  fullscreenLabel: string;
  width?: number;
  height?: number;
};

export default function FxHeroLoopVideo({
  webmSrc,
  mp4Src,
  poster,
  alt,
  caption,
  fullscreenLabel,
  width = 1280,
  height = 720,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleFullscreen = useCallback(() => {
    const video = videoRef.current as FullscreenVideoElement | null;
    if (!video) return;

    try {
      if (typeof video.requestFullscreen === 'function') {
        void Promise.resolve(video.requestFullscreen()).catch(() => {});
      } else if (typeof video.webkitRequestFullscreen === 'function') {
        void Promise.resolve(video.webkitRequestFullscreen()).catch(() => {});
      } else if (typeof video.webkitEnterFullscreen === 'function') {
        video.webkitEnterFullscreen();
      } else if (typeof video.msRequestFullscreen === 'function') {
        void Promise.resolve(video.msRequestFullscreen()).catch(() => {});
      }
      if (video.paused) {
        void video.play().catch(() => {});
      }
    } catch {
      // Ignore browser fullscreen rejections
    }
  }, []);

  return (
    <figure className="fx-media fx-media--auto fx-media--photo fx-media--bare fx-hero-video-wrap">
      <video
        ref={videoRef}
        className="fx-media-img fx-hero-loop-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        width={width}
        height={height}
        aria-label={alt}
      >
        <source src={webmSrc} type="video/webm" />
        <source src={mp4Src} type="video/mp4" />
      </video>
      <button
        type="button"
        className="fx-hero-video-fs-btn"
        onClick={handleFullscreen}
        aria-label={fullscreenLabel}
        title={fullscreenLabel}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="15 3 21 3 21 9" />
          <polyline points="9 21 3 21 3 15" />
          <line x1="21" y1="3" x2="14" y2="10" />
          <line x1="3" y1="21" x2="10" y2="14" />
        </svg>
      </button>
      <figcaption className="visually-hidden">{caption}</figcaption>
    </figure>
  );
}
