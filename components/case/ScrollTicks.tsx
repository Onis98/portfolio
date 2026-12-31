"use client";

import { useEffect, useRef } from "react";
import styles from "./ScrollTicks.module.css";

const COUNT = 48;
/** How many lines either side of the reading position grow with it. */
const REACH = 4;

/**
 * Short horizontal lines down the right edge of the page, fixed in place.
 * The lines at the reader's position in the page grow longer and darker,
 * tapering off either side, and the highlight glides down as the page
 * scrolls (eased a little, so it trails smoothly).
 */
export function ScrollTicks() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ticks = [...ref.current!.children] as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = 0;
    let current = 0;
    let frame = 0;

    const paint = () => {
      frame = 0;
      current = reduce ? target : current + (target - current) * 0.18;
      if (Math.abs(target - current) < 0.001) current = target;
      const at = current * (COUNT - 1);
      ticks.forEach((tick, i) => {
        const near = Math.max(0, 1 - Math.abs(i - at) / REACH);
        const ease = near * near * (3 - 2 * near); // smoothstep
        tick.style.transform = `scaleX(${(1 + ease * 1.75).toFixed(3)})`;
        tick.style.opacity = (0.22 + ease * 0.78).toFixed(3);
      });
      if (current !== target) frame = requestAnimationFrame(paint);
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className={styles.ticks} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <span key={i} className={styles.tick} />
      ))}
    </div>
  );
}
