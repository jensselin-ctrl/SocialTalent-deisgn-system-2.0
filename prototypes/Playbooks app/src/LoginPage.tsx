import { useState } from "react";
import {
  ForgotPasswordBlock,
  LoginBlock,
  LoginPageFooter,
  LoginWelcomeImage,
} from "@design-system";
import styles from "./LoginPage.module.css";

interface LoginPageProps {
  onSuccess: () => void;
  onPasswordResetRequested: () => void;
}

type Block = "login" | "forgot";

/** Duration of the .leaving fade-out keyframe in LoginPage.module.css. */
const LEAVE_MS = 400;

export function LoginPage({ onSuccess, onPasswordResetRequested }: LoginPageProps) {
  const [block, setBlock] = useState<Block>("login");
  const [leaving, setLeaving] = useState(false);

  const swapTo = (next: Block) => {
    if (next === block || leaving) return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      setBlock(next);
      return;
    }
    setLeaving(true);
    window.setTimeout(() => {
      setBlock(next);
      setLeaving(false);
    }, LEAVE_MS);
  };

  return (
    <div className={styles.page}>
      <div className={styles.leftColumn}>
        <div
          className={`${styles.blockSlot} ${leaving ? styles.leaving : ""}`}
          key={block}
        >
          {block === "login" ? (
            <LoginBlock
              title="Welcome to SocialTalent AI Playbooks"
              onSubmit={onSuccess}
              onGoogleLogin={onSuccess}
              onMicrosoftLogin={onSuccess}
              onForgotPassword={() => swapTo("forgot")}
            />
          ) : (
            <ForgotPasswordBlock
              onSubmit={onPasswordResetRequested}
              onGoBack={() => swapTo("login")}
            />
          )}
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
