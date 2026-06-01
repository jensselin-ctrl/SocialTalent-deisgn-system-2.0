import {
  LoginBlock,
  LoginPageFooter,
  LoginWelcomeImage,
} from "@design-system";
import styles from "./LoginPage.module.css";

interface LoginPageProps {
  onSuccess: () => void;
}

export function LoginPage({ onSuccess }: LoginPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.leftColumn}>
        <div className={styles.blockSlot}>
          <LoginBlock
            onSubmit={onSuccess}
            onGoogleLogin={onSuccess}
            onMicrosoftLogin={onSuccess}
          />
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
