import { ImageResponse } from "next/og";

/** Social preview size (Open Graph / X large card). */
export const ogSize = { width: 1200, height: 630 };

/**
 * The site's link preview: plain and light like the site, a small grey
 * eyebrow, a large title and a grey line under it.
 */
export function ogImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 88px",
          background: "linear-gradient(180deg, #ffffff 0%, #f3f3f4 100%)",
          color: "#2a2a2a",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#878788" }}>{eyebrow}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 72, lineHeight: 1.1, letterSpacing: -1.5, maxWidth: 980 }}>{title}</div>
          {subtitle && (
            <div style={{ display: "flex", fontSize: 30, lineHeight: 1.4, color: "#6e6e73", maxWidth: 960 }}>{subtitle}</div>
          )}
        </div>
      </div>
    ),
    ogSize,
  );
}
