import Link from "next/link";
import type { WorkYear } from "@/lib/site";
import styles from "./WorkList.module.css";

export function WorkList({ years }: { years: WorkYear[] }) {
  return (
    <section className={styles.work} aria-label="Work">
      {years.map((group) => (
        <div key={group.year} className={styles.year}>
          <h2 className={styles.yearLabel}>{group.year}</h2>
          <ul className={styles.list}>
            {group.items.map((item) => {
              const muted = item.beta ? styles.muted : undefined;
              return (
                <li key={item.title} className={styles.item}>
                  {item.slug ? (
                    <Link href={`/work/${item.slug}`} className={muted}>
                      {item.title}
                    </Link>
                  ) : (
                    <span className={muted}>{item.title}</span>
                  )}
                  {item.beta && <span className={styles.badge}>Beta</span>}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
