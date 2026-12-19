import { Profile } from "@/components/Profile";
import styles from "./layout.module.css";

/** Shared by Home (Work), Experiments and About: the profile stays put, the section below changes. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className={styles.page}>
      <Profile />
      {children}
    </main>
  );
}
