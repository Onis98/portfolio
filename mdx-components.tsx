import type { MDXComponents } from "mdx/types";
import { Callout, Figure, Gallery, Intro, Section } from "@/components/case/CaseContent";

/**
 * Components available in every case-study MDX file without importing them:
 * <Intro>, <Section title="…">, <Figure />, <Callout emoji="…">, <Gallery>.
 * (The clickable Iteration 3 prototype, components/case/prototype, is not on
 * any page; register it here again to use it, at the cost of its font and
 * script on every case study.) Markdown links
 * get the site's italic underlined link style; external ones open in a new tab.
 */
const components: MDXComponents = {
  a: ({ href = "", children }) => {
    const external = /^https?:\/\//.test(href);
    return (
      <a
        className="em-link"
        href={href}
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {children}
      </a>
    );
  },
  Intro,
  Section,
  Figure,
  Callout,
  Gallery,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
