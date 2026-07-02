import { LogoLoop } from "@design-system";
import styles from "./LoadingPage.module.css";

export function LoadingPage() {
  return (
    <div className={styles.page}>
      <LogoLoop size="lg" aria-label="Loading" />
    </div>
  );
}
