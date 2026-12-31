"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import styles from "./NextProject.module.css";

/** How far to keep scrolling past the bottom (wheel delta / finger travel) to move on. */
const PULL_WHEEL = 260;
const PULL_TOUCH = 140;
/** A pause this long in wheel events marks a new gesture (not momentum from the last one). */
const NEW_GESTURE_MS = 180;

/**
 * The end of a case study: a dark pill with the next project's title and a
 * ↓ arrow, over a grey wash at the foot of the page. Clicking the pill opens
 * the next case study; so does carrying on scrolling once at the very bottom,
 * the grey deepening and the arrow dipping as the reader pulls.
 */
export function NextProject({ slug, title }: { slug: string; title: string }) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const href = `/work/${slug}`;

  useEffect(() => {
    router.prefetch(href);
    const section = sectionRef.current!;
    let pull = 0;
    let leaving = false;
    let armed = false;
    let lastWheel = 0;
    let release = 0;
    let touchY: number | null = null;

    const atBottom = () =>
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

    const setPull = (value: number) => {
      pull = Math.min(1, Math.max(0, value));
      section.style.setProperty("--pull", pull.toFixed(3));
      if (pull >= 1 && !leaving) {
        leaving = true;
        router.push(href);
      }
    };
    const letGo = () => {
      if (!leaving) setPull(0);
    };

    // Shown once the reader reaches it.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) section.dataset.shown = "";
      },
      { threshold: 0.2 },
    );
    io.observe(section);

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      if (!atBottom() || e.deltaY <= 0) {
        armed = false;
        if (e.deltaY < 0) letGo();
        return;
      }
      // Momentum that carried the page to the bottom doesn't count: wait for a new gesture.
      if (!armed) {
        if (gap < NEW_GESTURE_MS) return;
        armed = true;
      }
      setPull(pull + e.deltaY / PULL_WHEEL);
      clearTimeout(release);
      release = window.setTimeout(letGo, 320);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchY = atBottom() ? e.touches[0].clientY : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null) {
        if (atBottom()) touchY = e.touches[0].clientY;
        return;
      }
      setPull((touchY - e.touches[0].clientY) / PULL_TOUCH);
    };
    const onTouchEnd = () => {
      touchY = null;
      letGo();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    return () => {
      io.disconnect();
      clearTimeout(release);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [router, href]);

  return (
    <section ref={sectionRef} className={styles.next} aria-label="Next case study">
      <div className={styles.frame}>
        <div className={styles.pillRow}>
          <button type="button" className={styles.pill} onClick={() => router.push(href)}>
            <span className={styles.pillTitle}>{title}</span>
            <svg className={styles.arrow} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M8 3v9.5M3.75 8.5 8 12.75l4.25-4.25"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="visually-hidden">: next case study</span>
          </button>
        </div>
      </div>
    </section>
  );
}
