import { SoundToggle } from "./SoundToggle";
import { ThemePicker } from "./ThemePicker";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  return (
    <header className={`${styles.header} header-enter`}>
      <SoundToggle />
      <ThemePicker />
    </header>
  );
}
