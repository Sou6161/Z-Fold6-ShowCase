import { useEffect, useRef } from "react";

/**
 * Muted looping clip that plays only while visible.
 * Encode clips at 60 fps: with a 30 fps clip on screen, Chrome can lower the
 * whole page to 30 fps, which makes scrolling look rough.
 */
const AutoVideo = ({ src, poster, label, className = "" }) => {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.controls = true;
      return;
    }
    let visible = false;
    let covered = false;
    const sync = () => {
      if (visible && !covered) {
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.25 }
    );
    observer.observe(video);

    // Stacked cards report when another card is lying on top of them.
    const card = video.closest(".stack-item");
    const onCovered = (event) => {
      if (event.detail === covered) return;
      covered = event.detail;
      sync();
    };
    card?.addEventListener("covered", onCovered);

    return () => {
      observer.disconnect();
      card?.removeEventListener("covered", onCovered);
    };
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={label}
      className={className}
      preload="none"
      muted
      loop
      playsInline
    />
  );
};

export default AutoVideo;
