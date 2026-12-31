/**
 * Site content.
 * The work list will move to MDX frontmatter once case studies exist.
 */

/**
 * The site's public address, for links that must be absolute (canonical
 * URLs, the sitemap, social previews). Set NEXT_PUBLIC_SITE_URL once there's
 * a domain; until then Vercel's production address is used, then localhost.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

/** Who the site is about: used in titles, descriptions and structured data. */
export const person = {
  name: "Yemi Onis",
  jobTitle: "Product Designer & Design Engineer",
  worksFor: "Paga",
  description:
    "Yemi Onis is a product designer and design engineer at Paga, leading the design experience at Pagaengine: designing how money moves, and how it feels when it does.",
};

export const links = {
  paga: "https://www.mypaga.com/pagagroup/",
  pagaengine: "https://pagaengine.com/",
};

/**
 * The name tag on the cursor (like Figma's multiplayer cursors): an
 * invitation until the music starts, then the visitor's own name, which they
 * type in when they first press play (or with "/" any time).
 */
export const cursorLabel = {
  idle: "Play sound",
  ask: "Type your name",
  playing: "Guest", // shown if they skip naming
};

export const connect = [
  { label: "Email", href: "mailto:yehmiionis37@gmail.com" },
  { label: "Linkedin", href: "https://www.linkedin.com/in/yemionis" },
  { label: "Github", href: "https://github.com/Onis98" },
  { label: "X", href: "https://x.com/yemiionis" },
  { label: "Are.na", href: "https://www.are.na/yemi-onis" },
];

export const stack = [
  { label: "Figma", icon: "/icons/figma.svg" },
  { label: "Claude", icon: "/icons/claude.svg" },
  { label: "Framer", icon: "/icons/framer.svg" },
  { label: "VS Code", icon: "/icons/vscode.svg" },
];

export type WorkItem = {
  title: string;
  /** Case-study slug: links to /work/[slug]. Leave it out for an entry with no page. */
  slug?: string;
  beta?: boolean;
};

export type WorkYear = { year: string; items: WorkItem[] };

export const work: WorkYear[] = [
  {
    year: "2026",
    items: [
      { title: "Direct Debit", slug: "direct-debit" },
      { title: "Card Issuance", slug: "card-issuance", beta: true },
      { title: "Gap Design system", slug: "gap-design-system" },
      { title: "Paypal", slug: "paypal", beta: true },
      { title: "Multi-currency & stablecoin accounts", slug: "multi-currency-stablecoin-accounts" },
    ],
  },
  {
    year: "2025",
    items: [
      { title: "Hydra" },
      { title: "Future of AI input layers" },
      { title: "Beyond blank canvas" },
      { title: "Design for performance" },
    ],
  },
];
