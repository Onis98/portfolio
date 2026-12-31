"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CaseSection } from "@/lib/caseStudies";
import styles from "./CaseSidebar.module.css";

/* eslint-disable @next/next/no-img-element */

/**
 * Left column of a case study: the back arrow (to Home) and the table of
 * contents.
 *
 * Contents states (Figma "Frame 7"):
 *   default: grey
 *   hover:   dark
 *   clicked: dark: the section you jumped to, or are reading
 * Clicking scrolls smoothly to the section; while you scroll, the section in
 * view takes the clicked state.
 */
export function CaseSidebar({
  sections,
  preview = false,
}: {
  sections: CaseSection[];
  /** A still copy (no links, no tracking), for the peek at the next case study. */
  preview?: boolean;
}) {
  const [active, setActive] = useState<string | null>(null);
  // While a clicked jump is scrolling, don't let the passing sections take over.
  const lockUntil = useRef(0);

  useEffect(() => {
    if (preview) return;
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    const update = () => {
      if (performance.now() < lockUntil.current) return;
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && els.length) current = els[els.length - 1].id;
      setActive(current);
    };
    const release = () => {
      lockUntil.current = 0;
      update();
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("scrollend", release);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("scrollend", release);
    };
  }, [sections, preview]);

  const jump = (e: React.MouseEvent, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    setActive(id);
    lockUntil.current = performance.now() + 1200;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  };

  if (preview) {
    return (
      <aside className={styles.sidebar}>
        <span className={styles.back}>
          <img src="/icons/arrow-u-up-left.svg" width={16} height={16} alt="" className={styles.arrow} />
        </span>
        {sections.length > 0 && (
          <ul className={styles.toc}>
            {sections.map((s) => (
              <li key={s.id}>
                <span className={styles.item}>
                  <span className={styles.text}>{s.title}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </aside>
    );
  }

  return (
    <aside className={styles.sidebar}>
      <Link href="/" className={styles.back} aria-label="Back to home">
        <img src="/icons/arrow-u-up-left.svg" width={16} height={16} alt="" className={styles.arrow} />
      </Link>

      {sections.length > 0 && (
        <nav aria-label="Sections">
          <ul className={styles.toc}>
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={styles.item}
                  aria-current={active === s.id ? "location" : undefined}
                  onClick={(e) => jump(e, s.id)}
                >
                  <span className={styles.text}>{s.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </aside>
  );
}
