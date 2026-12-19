"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./SectionNav.module.css";

const sections = [
  { label: "Work", href: "/" },
  { label: "Experiments", href: "/experiments" },
  { label: "About", href: "/about" },
];

/** In the design the current section is shown in the muted grey. */
export function SectionNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav className={`${styles.nav} ${className ?? ""}`} aria-label="Sections">
      {sections.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          scroll={false}
          aria-current={pathname === s.href ? "page" : undefined}
        >
          {s.label}
        </Link>
      ))}
    </nav>
  );
}
