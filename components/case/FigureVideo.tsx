"use client";

import { useEffect, useRef, useState } from "react";

/** How far ahead of the window a video starts loading. */
const LOAD_AHEAD = "800px 0px";

/**
 * A silent screen recording that loops inside a figure thumbnail.
 * It plays only while it is on screen, and stays on its poster frame for
 * visitors who ask for reduced motion (they can still start it themselves).
 *
 * Unless `priority` (the first one on a page), nothing is downloaded, not even
 * the poster, until the video comes within LOAD_AHEAD of the window.
 */
export function FigureVideo({
  src,
  poster,
  label,
  priority = false,
}: {
  src: string;
  poster?: string;
  label?: string;
  priority?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(priority);

  // Load once it's close.
  useEffect(() => {
    if (near) return;
    const video = ref.current!;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: LOAD_AHEAD },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [near]);

  // Play while on screen.
  useEffect(() => {
    if (!near) return;
    const video = ref.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) {
      video.pause();
      video.controls = true;
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [near]);

  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      poster={near ? poster : undefined}
      aria-label={label}
      muted
      loop
      playsInline
      preload={priority ? "auto" : "metadata"}
      disablePictureInPicture
    />
  );
}
