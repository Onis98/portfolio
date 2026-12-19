import styles from "./template.module.css";

/** Remounts on every navigation, so each section fades in. */
export default function SectionTemplate({ children }: { children: React.ReactNode }) {
  return <div className={styles.fade}>{children}</div>;
}
