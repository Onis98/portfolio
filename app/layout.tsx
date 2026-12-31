import type { Metadata, Viewport } from "next";
import { Aura } from "@/components/Aura";
import { Cursor } from "@/components/Cursor";
import { FirstLoadMarker } from "@/components/Reveal";
import { SiteHeader } from "@/components/SiteHeader";
import { connect, person, siteUrl } from "@/lib/site";
import { AURA_THEMES } from "@/lib/theme";
import "./globals.css";

const siteName = person.name;
const defaultTitle = `${person.name} — Product Design & Design Engineering`;
const xHandle = connect.find((c) => c.label === "X")?.href.split("/").pop();

/**
 * Site-wide metadata. Case studies set their own title, description,
 * canonical URL and preview (app/work/[slug]); the Open Graph image comes
 * from app/opengraph-image.tsx (and each case study's own).
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: defaultTitle, template: `%s — ${siteName}` },
  description: person.description,
  applicationName: siteName,
  authors: [{ name: person.name, url: siteUrl }],
  creator: person.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName,
    locale: "en_US",
    url: "/",
    title: defaultTitle,
    description: person.description,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: person.description,
    ...(xHandle && { creator: `@${xHandle}` }),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff", // the site always opens in the light theme
};

// Runs before first paint: flags non-Apple systems, which get Regular weight
// instead of Medium. The site always loads in the light theme (data-theme
// below); a theme picked in the panel lasts until the next load.
const bootScript = `(function(){var d=document.documentElement;var p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||"";d.dataset.os=/mac|iphone|ipad|ipod|ios/i.test(p)||/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent)?"apple":"other"})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-os="apple" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <div className="backdrop" aria-hidden="true">
          {AURA_THEMES.map((id) => (
            <Aura key={id} variant={id} />
          ))}
        </div>
        <SiteHeader />
        {children}
        <FirstLoadMarker />
        <Cursor />
      </body>
    </html>
  );
}
