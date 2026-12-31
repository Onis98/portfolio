import Image from "next/image";
import { slugify } from "@/lib/slug";
import { FigureExpand } from "./FigureExpand";
import { FigureVideo } from "./FigureVideo";
import styles from "./CaseContent.module.css";

/** The short summary under the case-study title (501px wide). */
export function Intro({ children }: { children: React.ReactNode }) {
  return <div className={styles.intro}>{children}</div>;
}

/**
 * A titled part of the case study. The title is a 15px heading followed by a
 * blank line, and becomes an entry in the sidebar's table of contents.
 */
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section id={slugify(title)} className={styles.section}>
      <h2 className={styles.heading}>{title}</h2>
      {children}
    </section>
  );
}

/**
 * An image block. Without a src it shows the grey placeholder from the design.
 *   size="hero": 631×347, starting 43px left of the text column
 *   default:     501×298, in line with the text
 *   size="wide": 826×347, breaking 150px out to the left
 *   height={…}:  a different height (e.g. 102 for a short strip)
 *   caption="…": grey italic caption, centred, 8px below
 *   width={…}:   a narrower figure (e.g. 380)
 *   ratio="1178 / 772": keep the image's own shape (no cropping) at any width
 *   fit="contain": show the whole image, smaller, on the thumbnail grey
 *   fit="top":   on the grey, in from the top and sides, cut off by the bottom edge
 *   expand:      a white button (bottom right) that opens the image in a modal
 *   priority:    load straight away (the first figure on a page); others wait
 *                until they're near the window
 *   video="/videos/…": a silent looping recording instead of an image
 *                     (poster="…" is the frame shown while it loads)
 */
export function Figure({
  size,
  src,
  alt = "",
  height,
  caption,
  width,
  video,
  poster,
  ratio,
  fit,
  expand,
  priority = false,
}: {
  size?: "hero" | "wide";
  src?: string;
  video?: string;
  poster?: string;
  ratio?: string;
  fit?: "contain" | "top";
  expand?: boolean;
  priority?: boolean;
  alt?: string;
  height?: number;
  width?: number;
  caption?: string;
}) {
  const vars: Record<string, string> = {};
  if (height) vars["--figure-h"] = `${height}px`;
  if (width) vars["--figure-w"] = `${width}px`;
  const style = height || width ? (vars as React.CSSProperties) : undefined;
  return (
    <figure className={`${styles.figure} ${size ? styles[size] : ""}`} style={style}>
      <div
        className={`${styles.frame} ${fit ? styles[fit] : ""}`}
        style={ratio ? { aspectRatio: ratio, height: "auto" } : undefined}
      >
        {video ? (
          <FigureVideo src={video} poster={poster} label={alt || undefined} priority={priority} />
        ) : (
          src && (
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 1100px) 100vw, 826px"
              {...(priority && { preload: true, fetchPriority: "high" as const })}
            />
          )
        )}
        {expand && src && <FigureExpand src={src} alt={alt} caption={caption} />}
      </div>
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}

/** A highlighted line on the grey thumbnail colour, with an emoji (the "Goal" box). */
export function Callout({ emoji, children }: { emoji?: string; children: React.ReactNode }) {
  return (
    <aside className={styles.callout}>
      {emoji && (
        <span className={styles.emoji} aria-hidden="true">
          {emoji}
        </span>
      )}
      <div className={styles.calloutText}>{children}</div>
    </aside>
  );
}

export { Gallery } from "./Gallery";
