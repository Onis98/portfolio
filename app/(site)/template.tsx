import { Reveal } from "@/components/Reveal";

/** Remounts on every navigation, so each section plays the reveal. */
export default function SectionTemplate({ children }: { children: React.ReactNode }) {
  return <Reveal>{children}</Reveal>;
}
