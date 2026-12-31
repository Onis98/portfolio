import Image from "next/image";
import { connect, links, stack } from "@/lib/site";
import { Reveal } from "./Reveal";
import { SectionNav } from "./SectionNav";
import styles from "./Profile.module.css";

/* eslint-disable @next/next/no-img-element */

/** Portrait, intro, Connect, My Stack and the Work / Experiments / About nav. */
export function Profile() {
  return (
    <Reveal>
      <section className={styles.profile} aria-label="About Yemi">
        <div className={styles.portrait}>
          <Image
            src="/images/portrait.jpg"
            alt="Portrait of Yemi Onis"
            width={177}
            height={206}
            sizes="177px"
            preload
            fetchPriority="high"
          />
        </div>

        <div className={styles.intro}>
          <h1>Yemi Onis</h1>
          <p className={styles.role}>
            Product Design &amp; Design Engineering at{" "}
            <a className="em-link" href={links.paga} target="_blank" rel="noopener noreferrer">
              Paga
            </a>
          </p>
          <Bio className={styles.bio} />
        </div>

        <nav className={`${styles.row} ${styles.connect}`} aria-label="Connect">
          <span className={styles.label}>Connect</span>
          {connect.map((c) => (
            <a
              key={c.label}
              href={c.href}
              {...(c.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
            >
              {c.label}
            </a>
          ))}
        </nav>

        <div className={`${styles.row} ${styles.stack}`}>
          <span className={styles.label}>My Stack</span>
          <ul className={styles.icons}>
            {stack.map((s) => (
              <li key={s.label}>
                <img src={s.icon} width={18} height={18} alt={s.label} title={s.label} />
              </li>
            ))}
          </ul>
        </div>

        <SectionNav className={styles.nav} />
      </section>
    </Reveal>
  );
}

export function Bio({ className }: { className?: string }) {
  return (
    <div className={`prose ${className ?? ""}`}>
      <p>
        I currently lead the design experience at{" "}
        <a className="em-link" href={links.pagaengine} target="_blank" rel="noopener noreferrer">
          Pagaengine
        </a>
        <br />
        where I design how money moves and feel when it does.
      </p>
      <p>
        In recent times I find myself tinkering with <em>code</em>, <em>agents</em> and{" "}
        <em>interaction design.</em>
      </p>
    </div>
  );
}
