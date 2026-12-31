"use client";

import { Geist } from "next/font/google";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import cs from "../CaseContent.module.css";
import {
  DetailsScreen,
  DoneScreen,
  EntryScreen,
  SCREENS,
  TransferScreen,
  type Screen,
} from "./DirectDebitScreens";
import styles from "./Prototype.module.css";

/** The checkout's own typeface (the design uses Geist). */
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

/** The window: a 28px title bar over the 442×688 checkout. */
const WIN_W = 442;
const WIN_H = 716;
/** Room the desktop keeps clear for the menu bar and the dock. */
const MENU_H = 28;
const DOCK_H = 92;

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const OPEN_MS = 620;
const CLOSE_MS = 480;

const SCREEN_NAMES: Record<Screen, string> = {
  entry: "Entry point",
  details: "Your details",
  transfer: "One time transfer",
  done: "Mandate created",
};

const noop = () => {};

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Translate + scale that puts rect `a` on top of rect `b` (centres matched, widths matched). */
function mapRect(a: DOMRect, b: DOMRect, parentScale: number) {
  const s = b.width / a.width;
  const dx = (b.left + b.width / 2 - (a.left + a.width / 2)) / parentScale;
  const dy = (b.top + b.height / 2 - (a.top + a.height / 2)) / parentScale;
  return `translate(${dx}px, ${dy}px) scale(${s})`;
}

function insetOf(r: DOMRect) {
  const right = window.innerWidth - r.right;
  const bottom = window.innerHeight - r.bottom;
  return `inset(${r.top}px ${right}px ${bottom}px ${r.left}px round 8px)`;
}

function TrafficLights({ onClose, onMinimize }: { onClose?: () => void; onMinimize?: () => void }) {
  return (
    <span className={styles.lights}>
      <button type="button" className={styles.red} onClick={onClose} aria-label="Close prototype" tabIndex={onClose ? 0 : -1} />
      <button type="button" className={styles.yellow} onClick={onMinimize} aria-label="Minimise to the Dock" tabIndex={onMinimize ? 0 : -1} />
      <span className={styles.green} />
    </span>
  );
}

function TitleBar(props: { onClose?: () => void; onMinimize?: () => void }) {
  return (
    <div className={styles.titlebar}>
      <TrafficLights {...props} />
      <span className={styles.title}>Branch · Direct Debit</span>
    </div>
  );
}

/**
 * A thumbnail for Iteration 3 (size="hero" / "wide" as for <Figure>). Clicking it zooms the card open into a
 * macOS-style desktop with the checkout running in a window, like opening an
 * app; closing zooms the window back down into the card.
 */
export function DirectDebitPrototype({ caption, size }: { caption?: string; size?: "hero" | "wide" }) {
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const miniRef = useRef<HTMLSpanElement>(null);

  // Fit the miniature window to the card's height (it changes on small screens).
  useEffect(() => {
    const card = cardRef.current!;
    const fit = () => {
      const k = Math.min((card.clientHeight - 36) / WIN_H, (card.clientWidth - 36) / WIN_W);
      card.style.setProperty("--k", k.toFixed(4));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(card);
    return () => ro.disconnect();
  }, []);

  const closed = useCallback(() => {
    setOpen(false);
    openRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <figure className={`${cs.figure} ${size ? cs[size] : ""}`}>
      <div ref={cardRef} className={`${cs.frame} ${styles.card}`} data-open={open || undefined}>
        <span className={styles.wallpaper} />
        <span ref={miniRef} className={`${styles.mini} ${geist.variable}`} aria-hidden="true" inert>
          <span className={styles.window}>
            <TitleBar />
            <EntryScreen go={noop} />
          </span>
        </span>
        {/* One button over the whole card (the miniature has buttons of its own). */}
        <button
          ref={openRef}
          type="button"
          className={styles.open}
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label="Open the Iteration 3 prototype"
        >
          <span className={styles.hint}>
            <span className={styles.play} aria-hidden="true" />
            Try the prototype
          </span>
        </button>
      </div>
      {caption && <figcaption className={cs.caption}>{caption}</figcaption>}
      {open &&
        createPortal(<Desktop cardRef={cardRef} miniRef={miniRef} onClosed={closed} />, document.body)}
    </figure>
  );
}

type Leaving = { screen: Screen; dir: 1 | -1; id: number };

function Desktop({
  cardRef,
  miniRef,
  onClosed,
}: {
  cardRef: React.RefObject<HTMLDivElement | null>;
  miniRef: React.RefObject<HTMLSpanElement | null>;
  onClosed: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const tileRef = useRef<HTMLButtonElement>(null);
  const winAnim = useRef<Animation | null>(null);
  const busy = useRef(false);

  const [fit, setFit] = useState(1);
  const fitRef = useRef(1);
  const [screen, setScreen] = useState<Screen>("entry");
  const screenRef = useRef<Screen>("entry");
  const [dir, setDir] = useState<0 | 1 | -1>(0);
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const [navId, setNavId] = useState(0);
  const [minimized, setMinimized] = useState(false);
  const [clock, setClock] = useState("");

  // Scale the window down when the screen is too small for it.
  useLayoutEffect(() => {
    const measure = () => {
      const h = (window.innerHeight - MENU_H - DOCK_H - 24) / WIN_H;
      const w = (window.innerWidth - 32) / WIN_W;
      fitRef.current = Math.min(1, h, w);
      setFit(fitRef.current);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Menu bar clock.
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    const tick = () => setClock(fmt.format(new Date()).replace(/,/g, ""));
    tick();
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, []);

  // Keep the page behind still while the desktop is up.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  /* ---------- Zoom open (card -> desktop) and closed ---------- */

  useLayoutEffect(() => {
    const root = rootRef.current!;
    const win = winRef.current!;
    win.focus({ preventScroll: true });
    if (reducedMotion()) {
      const fade = root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
      return () => fade.cancel();
    }
    const card = cardRef.current!.getBoundingClientRect();
    const mini = miniRef.current!.getBoundingClientRect();
    const opts = { duration: OPEN_MS, easing: EASE };
    // Measure before anything moves (in development React runs this twice).
    const from = mapRect(win.getBoundingClientRect(), mini, fitRef.current);
    const anims: Animation[] = [];
    anims.push(root.animate([{ clipPath: insetOf(card) }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], opts));
    anims.push(wallRef.current!.animate([{ transform: "scale(1.12)", filter: "blur(6px)" }, { transform: "none", filter: "none" }], opts));
    winAnim.current = win.animate([{ transform: from }, { transform: "none" }], opts);
    anims.push(winAnim.current);
    const fadeIn = { duration: 360, delay: OPEN_MS * 0.45, easing: "ease-out", fill: "backwards" as const };
    anims.push(menuRef.current!.animate([{ opacity: 0, transform: "translateY(-100%)" }, { opacity: 1, transform: "none" }], fadeIn));
    anims.push(dockRef.current!.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], fadeIn));
    return () => anims.forEach((x) => x.cancel());
  }, [cardRef, miniRef]);

  const close = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    const root = rootRef.current!;
    if (reducedMotion()) {
      root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished.then(onClosed);
      return;
    }
    const card = cardRef.current!.getBoundingClientRect();
    const mini = miniRef.current!.getBoundingClientRect();
    const opts = { duration: CLOSE_MS, easing: EASE, fill: "forwards" as const };
    const win = winRef.current!;
    winAnim.current?.cancel();
    const fade = { duration: 160, easing: "ease-in", fill: "forwards" as const };
    menuRef.current!.animate([{ opacity: 1 }, { opacity: 0 }], fade);
    dockRef.current!.animate([{ opacity: 1 }, { opacity: 0 }], fade);
    wallRef.current!.animate([{ transform: "none" }, { transform: "scale(1.12)" }], opts);
    if (!win.hidden) {
      win.animate([{ transform: "none" }, { transform: mapRect(win.getBoundingClientRect(), mini, fitRef.current) }], opts);
    }
    root
      .animate([{ clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: insetOf(card) }], opts)
      .finished.then(onClosed);
  }, [cardRef, miniRef, onClosed]);

  /* ---------- Minimise to the Dock, and back ---------- */

  const minimize = useCallback(() => {
    if (busy.current || minimized) return;
    const win = winRef.current!;
    const tile = tileRef.current!.getBoundingClientRect();
    winAnim.current?.cancel();
    if (reducedMotion()) {
      setMinimized(true);
      return;
    }
    busy.current = true;
    const anim = win.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: mapRect(win.getBoundingClientRect(), tile, fitRef.current), opacity: 0, borderRadius: "60px" },
      ],
      { duration: 460, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" },
    );
    winAnim.current = anim;
    anim.finished.then(() => {
      busy.current = false;
      setMinimized(true);
    }, noop);
  }, [minimized]);

  const restore = useCallback(() => {
    if (busy.current || !minimized) return;
    setMinimized(false);
  }, [minimized]);

  // Zoom back up out of the Dock once the window is showing again.
  const wasMinimized = useRef(false);
  useLayoutEffect(() => {
    const win = winRef.current!;
    if (minimized) {
      wasMinimized.current = true;
      return;
    }
    if (!wasMinimized.current) return;
    wasMinimized.current = false;
    winAnim.current?.cancel();
    win.focus({ preventScroll: true });
    if (reducedMotion()) return;
    const tile = tileRef.current!.getBoundingClientRect();
    winAnim.current = win.animate(
      [
        { transform: mapRect(win.getBoundingClientRect(), tile, fitRef.current), opacity: 0, borderRadius: "60px" },
        { transform: "none", opacity: 1 },
      ],
      { duration: 560, easing: EASE },
    );
  }, [minimized]);

  /* ---------- Screens ---------- */

  const go = useCallback((to: Screen) => {
    const from = screenRef.current;
    if (from === to) return;
    const d = SCREENS.indexOf(to) > SCREENS.indexOf(from) ? 1 : -1;
    screenRef.current = to;
    setLeaving(reducedMotion() ? null : { screen: from, dir: d, id: Date.now() });
    setDir(reducedMotion() ? 0 : d);
    setNavId((n) => n + 1);
    setScreen(to);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const render = (s: Screen, active: boolean) => {
    const props = { go: active ? go : noop, onClose: active ? close : noop };
    switch (s) {
      case "entry":
        return <EntryScreen {...props} />;
      case "details":
        return <DetailsScreen {...props} />;
      case "transfer":
        return <TransferScreen {...props} />;
      case "done":
        return <DoneScreen {...props} active={active && !minimized} />;
    }
  };

  return (
    <div
      ref={rootRef}
      className={styles.desktop}
      role="dialog"
      data-cursor-compact
      aria-modal="true"
      aria-label="Iteration 3 prototype: Direct Debit setup"
    >
      <div ref={wallRef} className={styles.wallpaper} />

      <div ref={menuRef} className={styles.menubar}>
        <div className={styles.menuLeft}>
          <strong>Branch</strong>
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Window</span>
          <span>Help</span>
        </div>
        <div className={styles.menuRight}>
          <span className={styles.steps} role="group" aria-label="Screens">
            {SCREENS.map((s, i) => (
              <button
                key={s}
                type="button"
                className={styles.stepDot}
                aria-label={`${i + 1}. ${SCREEN_NAMES[s]}`}
                aria-current={s === screen ? "step" : undefined}
                onClick={() => {
                  if (minimized) restore();
                  go(s);
                }}
              />
            ))}
          </span>
          <span className={styles.screenName}>{SCREEN_NAMES[screen]}</span>
          <span suppressHydrationWarning>{clock}</span>
          <button type="button" className={styles.done} onClick={close}>
            Close <kbd>esc</kbd>
          </button>
        </div>
      </div>

      <div className={styles.stage}>
        <div style={{ transform: `scale(${fit})` }} className={styles.fit}>
          <div
            ref={winRef}
            className={`${styles.window} ${styles.live} ${geist.variable}`}
            tabIndex={-1}
            hidden={minimized}
          >
            <TitleBar onClose={close} onMinimize={minimize} />
            <div className={styles.screens}>
              {leaving && (
                <div
                  key={`leave-${leaving.id}`}
                  className={styles.leave}
                  data-dir={leaving.dir}
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) setLeaving((l) => (l?.id === leaving.id ? null : l));
                  }}
                  inert
                >
                  {render(leaving.screen, false)}
                </div>
              )}
              <div key={`${screen}-${navId}`} className={styles.enter} data-dir={dir}>
                {render(screen, true)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div ref={dockRef} className={styles.dockWrap}>
        <div className={styles.dock}>
          <span className={`${styles.tile} ${styles.t1}`} aria-hidden="true" />
          <span className={`${styles.tile} ${styles.t2}`} aria-hidden="true" />
          <span className={`${styles.tile} ${styles.t3}`} aria-hidden="true" />
          <span className={`${styles.tile} ${styles.t4}`} aria-hidden="true" />
          <span className={styles.divider} aria-hidden="true" />
          <button
            ref={tileRef}
            type="button"
            className={`${styles.tile} ${styles.app}`}
            onClick={minimized ? restore : minimize}
            aria-label={minimized ? "Open the checkout window" : "Minimise the checkout window"}
            data-minimized={minimized || undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototypes/direct-debit/brand-logo.svg" alt="" width={40} height={40} />
          </button>
        </div>
      </div>
    </div>
  );
}
