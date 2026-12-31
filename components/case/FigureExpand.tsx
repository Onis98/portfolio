"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./CaseContent.module.css";

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const OPEN_MS = 460;
const CLOSE_MS = 340;

/** Phosphor "arrows-out-simple" (regular). */
function ExpandIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M216,48V96a8,8,0,0,1-16,0V67.31l-42.34,42.35a8,8,0,0,1-11.32-11.32L188.69,56H160a8,8,0,0,1,0-16h48A8,8,0,0,1,216,48ZM98.34,146.34,56,188.69V160a8,8,0,0,0-16,0v48a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16H67.31l42.35-42.34a8,8,0,0,0-11.32-11.32Z" />
    </svg>
  );
}

/** Phosphor "x" (regular). */
function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z" />
    </svg>
  );
}

/** Where the image is drawn inside its thumbnail (object-fit: contain, plus padding). */
function shownRect(img: HTMLImageElement) {
  const r = img.getBoundingClientRect();
  const cs = getComputedStyle(img);
  const pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight);
  const pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
  const bw = r.width - pl - pr, bh = r.height - pt - pb;
  const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : bw / bh;
  const w = Math.min(bw, bh * ratio), h = w / ratio;
  return { x: r.left + pl + (bw - w) / 2, y: r.top + pt + (bh - h) / 2, w, h, ratio };
}

/**
 * The white expand button in a thumbnail's bottom-right corner. It opens the
 * image larger in a modal on the thumbnail grey; the image grows out of the
 * thumbnail and shrinks back into it on close (Esc, the X, or the backdrop).
 */
export function FigureExpand({ src, alt, caption }: { src: string; alt?: string; caption?: string }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const label = caption ? caption.split(":")[0] : alt || "image";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.expand}
        aria-label={`Expand ${label}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <ExpandIcon />
      </button>
      {open &&
        createPortal(
          <Lightbox
            src={src}
            alt={alt}
            caption={caption}
            source={buttonRef}
            onClosed={() => {
              setOpen(false);
              buttonRef.current?.focus({ preventScroll: true });
            }}
          />,
          document.body,
        )}
    </>
  );
}

function Lightbox({
  src,
  alt,
  caption,
  source,
  onClosed,
}: {
  src: string;
  alt?: string;
  caption?: string;
  source: React.RefObject<HTMLButtonElement | null>;
  onClosed: () => void;
}) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The thumbnail's image, to grow out of and shrink back into.
  const thumb = () => source.current?.parentElement?.querySelector("img") ?? null;
  const ratio = (() => {
    const t = thumb();
    return t && t.naturalWidth ? `${t.naturalWidth} / ${t.naturalHeight}` : undefined;
  })();

  // From the thumbnail image's rect to the modal image's rect: translate + uniform scale.
  const flip = () => {
    const t = thumb();
    const img = imgRef.current;
    if (!t || !img) return null;
    const from = shownRect(t);
    const to = img.getBoundingClientRect();
    const s = from.w / to.width;
    return `translate(${from.x - to.left}px, ${from.y - to.top}px) scale(${s})`;
  };

  useLayoutEffect(() => {
    const backdrop = backdropRef.current!, surface = surfaceRef.current!, img = imgRef.current!;
    const chrome = [closeRef.current, captionRef.current].filter(Boolean) as HTMLElement[];
    const from = reduced ? null : flip();
    const t = thumb();
    if (t) t.style.visibility = "hidden";
    const anims = [
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: OPEN_MS * 0.7, easing: "ease-out" }),
      surface.animate(
        reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }],
        { duration: OPEN_MS, easing: EASE },
      ),
      ...chrome.map((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: OPEN_MS * 0.6, delay: OPEN_MS * 0.4, easing: "ease-out", fill: "backwards" })),
    ];
    if (from) anims.push(img.animate([{ transform: from, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: OPEN_MS, easing: EASE }));
    else anims.push(img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: OPEN_MS, easing: "ease-out" }));
    closeRef.current?.focus({ preventScroll: true });
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      anims.forEach((a) => a.cancel());
      html.style.overflow = overflow;
      if (t) t.style.visibility = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const backdrop = backdropRef.current!, surface = surfaceRef.current!, img = imgRef.current!;
    const chrome = [closeRef.current, captionRef.current].filter(Boolean) as HTMLElement[];
    const to = reduced ? null : flip();
    const opts = { duration: CLOSE_MS, easing: EASE, fill: "forwards" as const };
    const anims = [
      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], opts),
      surface.animate(reduced ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }], opts),
      ...chrome.map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { ...opts, duration: CLOSE_MS * 0.5 })),
      to
        ? img.animate([{ transform: "none", transformOrigin: "0 0" }, { transform: to, transformOrigin: "0 0" }], opts)
        : img.animate([{ opacity: 1 }, { opacity: 0 }], opts),
    ];
    Promise.all(anims.map((a) => a.finished)).then(onClosed, onClosed);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      // Only one control in here: keep focus on it.
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={caption || alt || "Image"} data-cursor-compact>
      <div ref={backdropRef} className={styles.lightboxBackdrop} onClick={close} />
      <div className={styles.lightboxPanel}>
        <div ref={surfaceRef} className={styles.lightboxSurface} />
        <button ref={closeRef} type="button" className={`${styles.expand} ${styles.lightboxClose}`} aria-label="Close" onClick={close}>
          <CloseIcon />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={imgRef} className={styles.lightboxImage} src={src} alt={alt ?? ""} style={ratio ? { aspectRatio: ratio } : undefined} />
        {caption && (
          <p ref={captionRef} className={`${styles.caption} ${styles.lightboxCaption}`}>
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
