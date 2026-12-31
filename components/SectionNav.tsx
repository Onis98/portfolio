"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./SectionNav.module.css";

const sections = [
  { label: "Work", href: "/" },
  { label: "Experiments", href: "/experiments" },
  { label: "About", href: "/about" },
];

/**
 * The current section is shown in the muted grey with a soft line underneath.
 * The clicked tab takes the active state straight away, before the next page
 * has loaded.
 */
export function SectionNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => setPending(null), [pathname]);

  const active = pending ?? pathname;

  return (
    <nav className={`${styles.nav} ${className ?? ""}`} aria-label="Sections">
      {sections.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          scroll={false}
          className={styles.tab}
          aria-current={active === s.href ? "page" : undefined}
          onClick={() => {
            if (s.href !== pathname) setPending(s.href);
          }}
        >
          {s.label}
        </Link>
      ))}
    </nav>
  );
}
