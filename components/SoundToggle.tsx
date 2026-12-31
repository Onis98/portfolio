"use client";

import { useEffect, useRef, useState } from "react";
import { JazzPiano } from "@/lib/jazzPiano";
import { soundState } from "@/lib/soundState";
import { SoundWave } from "./SoundWave";
import styles from "./SoundToggle.module.css";

/**
 * "Sound:", the waveform, and a play/pause button for a soft, generated jazz
 * piano (lib/jazzPiano.ts). Nothing plays until the visitor presses play;
 * until then the cursor's name tag invites them to ("Play sound").
 */
export function SoundToggle() {
  const [playing, setPlaying] = useState(false);
  const pianoRef = useRef<JazzPiano | null>(null);

  useEffect(() => {
    return () => {
      pianoRef.current?.dispose();
      pianoRef.current = null;
      soundState.set(false);
    };
  }, []);

  const toggle = async () => {
    const piano = (pianoRef.current ??= new JazzPiano());
    if (playing) {
      piano.stop();
      setPlaying(false);
      soundState.set(false);
      return;
    }
    const started = await piano.start();
    setPlaying(started);
    soundState.set(started);
  };

  return (
    <div className={styles.sound} data-enabled={playing || undefined}>
      <span aria-hidden="true">Sound:</span>
      <SoundWave className={styles.wave} playing={playing} enabled={playing} />
      <button
        type="button"
        className={styles.control}
        aria-label={playing ? "Pause" : "Play"}
        data-playing={playing || undefined}
        data-cursor-compact
        onClick={() => void toggle()}
      >
        <svg className={styles.play} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path
            d="M4.5 2.9v8.2c0 .6.66.97 1.17.65l6.36-4.1a.77.77 0 0 0 0-1.3L5.67 2.25a.77.77 0 0 0-1.17.65Z"
            fill="currentColor"
          />
        </svg>
        <svg className={styles.pause} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <rect x="3.5" y="2.5" width="2.6" height="9" rx="0.9" fill="currentColor" />
          <rect x="7.9" y="2.5" width="2.6" height="9" rx="0.9" fill="currentColor" />
        </svg>
        <span className={styles.tooltip} aria-hidden="true">
          {playing ? "Pause" : "Play"}
        </span>
      </button>
    </div>
  );
}
