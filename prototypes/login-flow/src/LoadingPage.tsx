import { LogoLoop } from "@design-system";
import styles from "./LoadingPage.module.css";

export function LoadingPage() {
  return (
    <div className={styles.page}>
      <LogoLoop size="4xl" aria-label="Loading" />
    </div>
  );
}
