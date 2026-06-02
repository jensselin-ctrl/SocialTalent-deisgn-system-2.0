import {
  CreatePasswordBlock,
  LoginPageFooter,
  LoginWelcomeImage,
} from "@design-system";
import styles from "./LoginPage.module.css";

interface CreatePasswordPageProps {
  onSuccess: () => void;
}

/**
 * Reset / create-password view (Figma 438:552 + 438:782).
 * Reuses LoginPage's two-column layout + cascade selectors so the block
 * waterfalls in on mount the same way LoginBlock does.
 */
export function CreatePasswordPage({ onSuccess }: CreatePasswordPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.leftColumn}>
        <div className={styles.blockSlot}>
          <CreatePasswordBlock onSubmit={onSuccess} />
        </div>
        <div className={styles.footerSlot}>
          <LoginPageFooter />
        </div>
      </div>
      <div className={styles.rightColumn}>
        <LoginWelcomeImage className={styles.imageFill} />
      </div>
    </div>
  );
}
