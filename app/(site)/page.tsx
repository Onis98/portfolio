import { JsonLd } from "@/components/JsonLd";
import { WorkList } from "@/components/WorkList";
import { connect, person, siteUrl, work } from "@/lib/site";

/** Who this is and what the site is, for search engines. */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: person.name,
      url: siteUrl,
      image: `${siteUrl}/images/portrait.jpg`,
      jobTitle: person.jobTitle,
      description: person.description,
      worksFor: { "@type": "Organization", name: person.worksFor, url: "https://www.mypaga.com" },
      sameAs: connect.filter((c) => c.href.startsWith("http")).map((c) => c.href),
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: person.name,
      description: person.description,
      publisher: { "@id": `${siteUrl}/#person` },
      inLanguage: "en",
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={structuredData} />
      <WorkList years={work} />
    </>
  );
}
