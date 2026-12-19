/**
 * Site content. Replace the "#" placeholders with real URLs.
 * The work list will move to MDX frontmatter once case studies exist.
 */

export const links = {
  paga: "#",
  pagaengine: "#",
};

export const connect = [
  { label: "Email", href: "#" },
  { label: "Linkedin", href: "#" },
  { label: "Github", href: "#" },
  { label: "X", href: "#" },
  { label: "Are.na", href: "#" },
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
