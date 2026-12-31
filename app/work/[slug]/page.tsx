import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseSidebar } from "@/components/case/CaseSidebar";
import { NextProject } from "@/components/case/NextProject";
import { ScrollTicks } from "@/components/case/ScrollTicks";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { caseStudies, getCaseStudy, getReadTime, getSections, getSummary } from "@/lib/caseStudies";
import { connect, person, siteUrl } from "@/lib/site";

const xHandle = connect.find((c) => c.label === "X")?.href.split("/").pop();
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

/** An MDX case study; it may export its own `title` and `readTime`. */
type CaseModule = {
  default: React.ComponentType;
  title?: string;
  readTime?: string;
};

const load = (slug: string) => import(`@/content/work/${slug}.mdx`) as Promise<CaseModule>;

/* eslint-disable @next/next/no-img-element */

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

/** Title and summary of a case study, for its metadata and structured data. */
async function describe(slug: string, fallbackTitle: string) {
  const [{ title }, summary] = await Promise.all([load(slug), getSummary(slug)]);
  const name = title ?? fallbackTitle;
  return { name, description: summary ?? `${name}: a case study by ${person.name}.` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  const { name, description } = await describe(slug, study.title);
  const url = `/work/${slug}`;
  // The title template in the root layout adds " — Yemi Onis".
  return {
    title: name,
    description,
    alternates: { canonical: url },
    // Page-level openGraph/twitter replace the root layout's, so repeat its shared fields.
    openGraph: {
      type: "article",
      siteName: person.name,
      locale: "en_US",
      url,
      title: `${name} — ${person.name}`,
      description,
      authors: [person.name],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} — ${person.name}`,
      description,
      ...(xHandle && { creator: `@${xHandle}` }),
    },
  };
}

/** Everything a case study shows: its contents list, title row and content. */
async function loadCase(slug: string, fallbackTitle: string) {
  const [{ default: Content, title, readTime }, sections, estimate] = await Promise.all([
    load(slug),
    getSections(slug),
    getReadTime(slug),
  ]);
  return { Content, sections, title: title ?? fallbackTitle, readTime: readTime ?? estimate };
}

/**
 * The page's two columns. Used for the case study itself and, unchanged, for
 * the peek at the next one, so the hand-over between them lines up exactly.
 */
function CaseColumns({
  study,
  preview = false,
}: {
  study: Awaited<ReturnType<typeof loadCase>>;
  preview?: boolean;
}) {
  const { Content } = study;
  return (
    <>
      <CaseSidebar sections={study.sections} preview={preview} />
      <article className={`prose ${styles.content}`}>
        <header className={styles.header}>
          <h1 className={styles.title}>{study.title}</h1>
          <p className={styles.readTime}>
            <img src="/icons/book-open.svg" width={14} height={14} alt="" />
            <span>{study.readTime}</span>
            <span className="visually-hidden"> read</span>
          </p>
        </header>
        <Content />
      </article>
    </>
  );
}

/**
 * A case study: content/work/<slug>.mdx, with the sidebar built from its
 * sections. It ends with a pill naming the next case study (the next entry
 * with a page, wrapping round), over a grey wash at the foot of the page.
 */
export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const entry = getCaseStudy(slug);
  if (!entry) notFound();
  const nextEntry = caseStudies[(caseStudies.indexOf(entry) + 1) % caseStudies.length];
  const [study, { title: nextTitle }, { description }] = await Promise.all([
    loadCase(slug, entry.title),
    load(nextEntry.slug),
    describe(slug, entry.title),
  ]);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${siteUrl}/work/${slug}`,
    url: `${siteUrl}/work/${slug}`,
    name: study.title,
    headline: study.title,
    description,
    dateCreated: entry.year,
    inLanguage: "en",
    author: { "@type": "Person", "@id": `${siteUrl}/#person`, name: person.name, url: siteUrl },
    isPartOf: { "@id": `${siteUrl}/#website` },
  };

  return (
    <Reveal>
      <JsonLd data={structuredData} />
      <main className={styles.layout} data-page="case">
        {/* Its own box, so the pinned contents list stops where the article ends */}
        <div className={styles.columns}>
          <CaseColumns study={study} />
        </div>
      </main>
      {nextEntry.slug !== slug && <NextProject slug={nextEntry.slug} title={nextTitle ?? nextEntry.title} />}
      <ScrollTicks />
    </Reveal>
  );
}
