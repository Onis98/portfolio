"use client";

import { useEffect, useRef, useState } from "react";
import { AmbientPiano } from "@/lib/ambientPiano";
import styles from "./SoundToggle.module.css";

const STORAGE_KEY = "sound";
const UNLOCK_EVENTS = ["pointerdown", "keydown", "touchend"] as const;

/**
 * "Sound:" — a soft ambient piano that starts as the site loads.
 * Browsers only allow audio after the visitor's first click, tap or key press,
 * so if autoplay is blocked it starts on that first interaction instead.
 */
export function SoundToggle() {
  const [enabled, setEnabled] = useState(true);
  const [playing, setPlaying] = useState(false);
  const pianoRef = useRef<AmbientPiano | null>(null);
  const enabledRef = useRef(enabled);
  const buttonRef = useRef<HTMLButtonElement>(null);

  enabledRef.current = enabled;

  useEffect(() => {
    const piano = new AmbientPiano();
    pianoRef.current = piano;

    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    const initial = saved !== "off";
    enabledRef.current = initial;
    setEnabled(initial);

    const tryStart = async () => {
      if (!enabledRef.current) return;
      const ok = await piano.start();
      setPlaying(ok);
      if (ok) removeUnlock();
    };

    // First interaction anywhere (except the toggle itself, which handles its own click).
    const onUnlock = (e: Event) => {
      if (buttonRef.current?.contains(e.target as Node)) return;
      void tryStart();
    };
    const removeUnlock = () =>
      UNLOCK_EVENTS.forEach((type) => document.removeEventListener(type, onUnlock, true));
    UNLOCK_EVENTS.forEach((type) => document.addEventListener(type, onUnlock, true));

    // Pause when the tab is hidden, resume when it comes back.
    const onVisibility = () => {
      if (document.hidden) {
        piano.stop();
        setPlaying(false);
      } else {
        void tryStart();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    void tryStart(); // works if the browser allows autoplay

    return () => {
      removeUnlock();
      document.removeEventListener("visibilitychange", onVisibility);
      piano.dispose();
      pianoRef.current = null;
    };
  }, []);

  const toggle = async () => {
    const piano = pianoRef.current;
    if (!piano) return;

    // Enabled but still silent (autoplay was blocked): this click starts it.
    const next = enabled && playing ? false : true;
    setEnabled(next);
    enabledRef.current = next;
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {}

    if (next) {
      setPlaying(await piano.start());
    } else {
      piano.stop();
      setPlaying(false);
    }
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      className={styles.toggle}
      aria-pressed={enabled && playing}
      data-enabled={enabled || undefined}
      data-playing={playing || undefined}
      onClick={toggle}
    >
      Sound:
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/sound.svg" width={7} height={11} alt="" />
      <span className="visually-hidden">{playing ? "on" : "off"}</span>
    </button>
  );
}
