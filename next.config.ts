import createMDX from "@next/mdx";
import type { NextConfig } from "next";

// Case-study media: let browsers and the CDN keep it for a day, and serve a
// stale copy while refreshing for a week (file names aren't versioned, so a
// replaced video shows up within a day).
const mediaCache = "public, max-age=86400, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // AVIF where the browser takes it (smaller), WebP otherwise.
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/videos/:path*", headers: [{ key: "Cache-Control", value: mediaCache }] },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: mediaCache }] },
      { source: "/icons/:path*", headers: [{ key: "Cache-Control", value: mediaCache }] },
    ];
  },
};

// Case studies are MDX documents in content/work, imported by app/work/[slug].
const withMDX = createMDX({});

export default withMDX(nextConfig);
