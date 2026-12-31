import { ogImage, ogSize } from "@/lib/og";
import { person } from "@/lib/site";

export const alt = `${person.name}: Product Design & Design Engineering`;
export const size = ogSize;
export const contentType = "image/png";

/** The link preview for Home (and any page without its own). */
export default function Image() {
  return ogImage({
    eyebrow: person.name,
    title: "Product Design & Design Engineering",
    subtitle: "Designing how money moves, and how it feels when it does. Paga · Pagaengine",
  });
}
