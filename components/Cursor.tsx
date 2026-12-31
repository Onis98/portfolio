"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { cursorLabel } from "@/lib/site";
import { soundState } from "@/lib/soundState";
import styles from "./Cursor.module.css";

const NAME_KEY = "cursor-name"; // "" = asked, but the visitor skipped
const MAX_NAME = 20;

/**
 * A multiplayer-style cursor, as in Figma: a coloured arrow with a name tag
 * whose colour follows the theme (--cursor in globals.css).
 *
 * - On landing, the tag reads "Play sound". Once the music has played, it
 *   shows the visitor's name from then on, even when paused.
 * - The first time the visitor presses play, the tag turns into a little
 *   field ("Type your name") with a blinking caret: they just type, no click
 *   needed. Enter (or a click anywhere) keeps it; Esc skips it ("Guest").
 * - Press "/" at any time to rename (as with Figma's cursor chat). The name
 *   is remembered on this browser, so returning visitors see it straight away.
 *
 * Mouse and trackpad only: touch screens keep their usual behaviour, and the
 * system cursor is only hidden once this one has appeared. Over the play
 * button the tag tucks away, so it doesn't cover the button's tooltip.
 */
export function Cursor() {
  const playing = useSyncExternalStore(soundState.subscribe, soundState.get, soundState.getServer);
  const [name, setName] = useState<string | null>(null); // null = never asked
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [hasPlayed, setHasPlayed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number>();

  const save = (value: string) => {
    setName(value);
    try {
      localStorage.setItem(NAME_KEY, value);
    } catch {}
  };
  const startEditing = () => {
    setDraft(name ?? "");
    setEditing(true);
  };
  const finish = (keep: boolean) => {
    const value = draft.trim().slice(0, MAX_NAME);
    if (keep && value) save(value);
    else if (name === null) save(""); // skipped: don't ask again
    setEditing(false);
  };

  // Remembered name from an earlier visit.
  useEffect(() => {
    try {
      setName(localStorage.getItem(NAME_KEY));
    } catch {}
  }, []);

  useEffect(() => {
    if (playing) setHasPlayed(true);
  }, [playing]);

  // First play: ask for a name (only with a mouse, where the tag is visible).
  useEffect(() => {
    if (playing && name === null && document.documentElement.dataset.cursor === "on") {
      setDraft("");
      setEditing(true);
    }
  }, [playing, name]);

  // While naming, the page hides the play button's tooltip.
  useEffect(() => {
    const html = document.documentElement;
    if (editing) html.dataset.naming = "";
    else delete html.dataset.naming;
  }, [editing]);

  // Typing goes straight into the tag.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!editing) {
        const t = e.target as HTMLElement;
        if (e.key !== "/" || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
        if (document.documentElement.dataset.cursor !== "on") return;
        e.preventDefault();
        startEditing();
        return;
      }
      if (e.key === "Enter") finish(true);
      else if (e.key === "Escape") finish(false);
      else if (e.key === "Backspace") setDraft((d) => d.slice(0, -1));
      else if (e.key.length === 1) setDraft((d) => (d.length < MAX_NAME ? d + e.key : d));
      else return; // Tab, arrows… behave as usual
      e.preventDefault(); // e.g. Space shouldn't scroll while typing a name
    };
    const onDown = () => editing && finish(true);
    window.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
    };
  });

  // Position, visibility and press state.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = rootRef.current!;
    const html = document.documentElement;
    let x = 0;
    let y = 0;
    let frame = 0;

    const render = () => {
      frame = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(render);
      if (!el.hasAttribute("data-visible")) {
        render(); // appear where the pointer is, not where it last was
        el.setAttribute("data-visible", "");
        html.dataset.cursor = "on";
      }
      el.toggleAttribute("data-compact", !!(e.target as Element).closest?.("[data-cursor-compact]"));
    };
    const hide = () => el.removeAttribute("data-visible");
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) hide(); // left the window
    };
    const onDown = () => el.setAttribute("data-down", "");
    const onUp = () => el.removeAttribute("data-down");

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseout", onOut);
    window.addEventListener("blur", hide);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("blur", hide);
      delete html.dataset.cursor;
    };
  }, []);

  // What the tag shows.
  let key: string;
  let content: React.ReactNode;
  if (editing) {
    key = "editing";
    content = draft ? (
      <>
        {draft}
        <span className={styles.caret} />
        <span className={styles.key}>↵</span>
      </>
    ) : (
      <>
        <span className={styles.caret} />
        <span className={styles.placeholder}>{cursorLabel.ask}</span>
      </>
    );
  } else if (hasPlayed) {
    key = `name:${name}`;
    content = name || (
      <>
        {cursorLabel.playing}
        <span className={styles.key} title="Press / to add your name">
          /
        </span>
      </>
    );
  } else {
    key = "idle";
    content = cursorLabel.idle;
  }

  // The tag eases to the width of its new content.
  useLayoutEffect(() => {
    if (textRef.current) setWidth(textRef.current.offsetWidth);
  }, [key, draft]);

  return (
    <div
      ref={rootRef}
      className={styles.cursor}
      data-editing={editing || undefined}
      aria-hidden="true"
    >
      <div className={styles.body}>
        <svg className={styles.arrow} width="18" height="18" viewBox="0 0 18 18">
          <path
            d="M2.6 1.8c-.52-.19-1.01.3-.82.82l4.9 13.6c.21.6 1.06.6 1.27-.01l1.9-5.38c.07-.2.22-.35.42-.42l5.38-1.9c.6-.21.61-1.06.01-1.27L2.6 1.8Z"
            strokeLinejoin="round"
          />
        </svg>
        <div className={styles.tag} style={{ width }}>
          <span key={key} ref={textRef} className={styles.text}>
            {content}
          </span>
        </div>
      </div>
    </div>
  );
}
