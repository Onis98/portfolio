"use client";

import { useEffect, useRef } from "react";
import styles from "./CaseContent.module.css";

/** Space kept right of the last card once it has come fully into view. */
const EDGE = 40;
const EDGE_NARROW = 24;

/**
 * A row of figures that runs from the text column to the edge of the window
 * and moves sideways as the page scrolls, with no extra space added to the
 * page: the first card sits in full view in the text column until the whole
 * row is on screen; from there the row slides left, into a fade in the gap
 * left of the column, so the last card is fully in view by the time the row
 * reaches the top of the window.
 *
 * With "reduce motion" on, the row stays put and scrolls sideways by hand.
 */
export function Gallery({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!;
    const track = trackRef.current!;
    el.dataset.linked = "";
    let frame = 0;
    let travel = 0;

    // How far the row slides: until its last card is fully in view.
    const measure = () => {
      const vw = document.documentElement.clientWidth;
      const first = track.firstElementChild as HTMLElement | null;
      const last = track.lastElementChild as HTMLElement | null;
      const rowWidth = first && last ? last.offsetLeft + last.offsetWidth - first.offsetLeft : 0;
      const rowLeft = el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft);
      const edge = vw <= 1100 ? EDGE_NARROW : EDGE;
      travel = Math.max(0, rowLeft + rowWidth - (vw - edge));
    };

    const update = () => {
      frame = 0;
      const top = el.getBoundingClientRect().top;
      // Starts when the whole row is on screen, ends as it reaches the top.
      const start = Math.max(1, window.innerHeight - el.offsetHeight);
      const progress = Math.max(0, (start - top) / start);
      const x = -travel * progress;
      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = () => {
      measure();
      schedule();
    };

    measure();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      delete el.dataset.linked;
      track.style.transform = "";
    };
  }, []);

  return (
    <div ref={ref} className={styles.gallery}>
      <div ref={trackRef} className={styles.track}>
        {children}
      </div>
    </div>
  );
}
