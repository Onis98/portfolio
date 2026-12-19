import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { THEMES, THEME_STORAGE_KEY } from "@/lib/theme";
import "./globals.css";

// Geist is only used for the "Beta" caption badge (Paga DS caption style).
const geist = Geist({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yemi Onis — Product Design & Design Engineering",
  description:
    "Yemi Onis leads the design experience at Pagaengine, designing how money moves and how it feels when it does.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint: applies the saved theme (no flash) and flags
// non-Apple systems, which get Regular weight instead of Medium.
const bootScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(${JSON.stringify(THEMES.map((t) => t.id))}.indexOf(t)>-1)d.dataset.theme=t}catch(e){}var p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||"";d.dataset.os=/mac|iphone|ipad|ipod|ios/i.test(p)||/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent)?"apple":"other"})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable} data-theme="light" data-os="apple" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <div className="backdrop" aria-hidden="true" />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
