"use client";

import { useEffect, useId, useRef, useState } from "react";
import { THEMES, isAuraTheme, type ThemeId } from "@/lib/theme";
import { Aura } from "./Aura";
import styles from "./ThemePicker.module.css";

/* eslint-disable @next/next/no-img-element */

/**
 * Figma "Component 1" — Default / Hover / Clicked.
 * The button and panel surfaces are CSS (measured from the Figma SVGs) so
 * they can turn to frosted glass in the Purple and Slate themes; the Palette
 * icon and the Light/Dark/Purple/Slate swatches are exported from Figma.
 */
export function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>("light");
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const choose = (id: ThemeId) => {
    setTheme(id);
    document.documentElement.dataset.theme = id;
    // Let the selection ring show for a beat, then slide the tray back in.
    window.setTimeout(() => setOpen(false), 180);
  };

  return (
    <div ref={rootRef} className={styles.picker} data-open={open || undefined}>
      <div id={panelId} className={styles.panel} role="group" aria-label="Theme" inert={!open}>
        <div className={styles.track}>
          {THEMES.map((t, i) => (
            <button
              key={t.id}
              type="button"
              className={styles.swatch}
              aria-label={`${t.label} theme`}
              aria-pressed={theme === t.id}
              style={{ "--from-end": THEMES.length - 1 - i } as React.CSSProperties}
              onClick={() => choose(t.id)}
            >
              {isAuraTheme(t.id) ? (
                <Aura variant={t.id} className={styles.aura} />
              ) : (
                <img src={`/icons/swatch-${t.id}.svg`} width={18} height={18} alt="" />
              )}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className={styles.button}
        aria-label="Change theme"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <img src="/icons/palette.svg" width={18} height={18} alt="" />
      </button>
    </div>
  );
}
