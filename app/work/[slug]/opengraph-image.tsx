import { caseStudies, getCaseStudy, getSummary } from "@/lib/caseStudies";
import { ogImage, ogSize } from "@/lib/og";
import { person } from "@/lib/site";

export const alt = `A case study by ${person.name}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

/** A case study's link preview: its title and the opening of its intro. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  const [{ title }, summary] = await Promise.all([
    import(`@/content/work/${slug}.mdx`) as Promise<{ title?: string }>,
    getSummary(slug),
  ]);
  return ogImage({
    eyebrow: `${person.name} · Case study${study ? ` · ${study.year}` : ""}`,
    title: title ?? study?.title ?? "Case study",
    subtitle: summary,
  });
}
