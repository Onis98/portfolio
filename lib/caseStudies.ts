import fs from "node:fs/promises";
import path from "node:path";
import { work } from "./site";
import { slugify } from "./slug";

export type CaseSection = { id: string; title: string };

/** Every work entry with a slug has a case study at content/work/<slug>.mdx. */
export const caseStudies = work.flatMap((group) =>
  group.items
    .filter((item) => item.slug)
    .map((item) => ({ slug: item.slug!, title: item.title, year: group.year })),
);

export function getCaseStudy(slug: string) {
  return caseStudies.find((study) => study.slug === slug);
}

async function readCase(slug: string) {
  const raw = await fs.readFile(path.join(process.cwd(), "content/work", `${slug}.mdx`), "utf8");
  return raw.replace(/\{\/\*[\s\S]*?\*\/\}/g, ""); // ignore {/* comments */}
}

/**
 * The sidebar's table of contents: the title of each <Section title="…"> in
 * the MDX file, in order. Read at build time, so the list is in the HTML.
 */
export async function getSections(slug: string): Promise<CaseSection[]> {
  const file = await readCase(slug);
  return [...file.matchAll(/<Section\s+title="([^"]+)"/g)].map(([, title]) => ({
    id: slugify(title),
    title,
  }));
}

/**
 * A plain-text summary for search results and link previews: the case
 * study's <Intro>, without markup, cut at about 160 characters.
 */
export async function getSummary(slug: string): Promise<string | undefined> {
  const file = await readCase(slug);
  const intro = file.match(/<Intro>([\s\S]*?)<\/Intro>/)?.[1];
  if (!intro) return undefined;
  const text = intro
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // [text](url) → text
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= 160) return text;
  const cut = text.slice(0, 157);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/**
 * Estimated reading time ("4 min"): words at 200 a minute, plus 12 seconds
 * an image. A case study can set its own with `export const readTime = "…"`.
 */
export async function getReadTime(slug: string): Promise<string> {
  const file = await readCase(slug);
  const text = file
    .replace(/^export .*$/gm, "")
    .replace(/<[^>]+>/g, " ") // components
    .replace(/[#*_>\-\[\]()]/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  const images = (file.match(/<Figure\b/g) ?? []).length;
  return `${Math.max(1, Math.round(words / 200 + images / 5))} min`;
}
