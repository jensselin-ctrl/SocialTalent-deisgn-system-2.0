import { useState } from "react";
import {
  Cascade,
  ForgotPasswordBlock,
  LoginBlock,
  LoginPageFooter,
  LoginWelcomeImage,
} from "@design-system";

/** Reaches the leaves inside LoginBlock / ForgotPasswordBlock /
 *  CreatePasswordBlock so the DS Cascade waterfalls them in DOM order. */
export const LOGIN_CASCADE_SELECTOR =
  ":scope > * > h1, :scope > * > form > *, :scope > * > a, :scope > * > p, :scope > * > div > *, :scope > * > button";
import styles from "./LoginPage.module.css";
import { useCascadeLanded } from "./useCascadeLanded";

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
  const [cascadeRef, landed] = useCascadeLanded(LOGIN_CASCADE_SELECTOR);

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
        <Cascade
          className={`${styles.blockSlot} ${leaving ? styles.leaving : ""}`}
          selector={LOGIN_CASCADE_SELECTOR}
          ref={cascadeRef}
          key={block}
        >
          {block === "login" ? (
            <LoginBlock
              title="Welcome to Cara's AI Playbooks"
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
