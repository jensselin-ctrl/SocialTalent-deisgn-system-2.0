import {
  Cascade,
  CreatePasswordBlock,
  LoginPageFooter,
  LoginWelcomeImage,
} from "@design-system";
import { LOGIN_CASCADE_SELECTOR } from "./LoginPage";
import styles from "./LoginPage.module.css";
import { useCascadeLanded } from "./useCascadeLanded";

interface CreatePasswordPageProps {
  onSuccess: () => void;
}

/**
 * Reset / create-password view (Figma 438:552 + 438:782).
 * Reuses LoginPage's two-column layout + cascade selectors so the block
 * waterfalls in on mount the same way LoginBlock does.
 */
export function CreatePasswordPage({ onSuccess }: CreatePasswordPageProps) {
  const [cascadeRef, landed] = useCascadeLanded(LOGIN_CASCADE_SELECTOR);
  return (
    <div className={styles.page}>
      <div className={styles.leftColumn}>
        <Cascade ref={cascadeRef} className={styles.blockSlot} selector={LOGIN_CASCADE_SELECTOR}>
          <CreatePasswordBlock onSubmit={onSuccess} />
        </Cascade>
        <div className={styles.footerSlot}>
          <LoginPageFooter />
        </div>
      </div>
      <div className={styles.rightColumn}>
        <LoginWelcomeImage
          className={styles.imageFill}
          effect="ripple"
          typewriter
          typewriterStarted={landed}
        />
      </div>
    </div>
  );
}
