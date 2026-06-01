import {
  forwardRef,
  useState,
  type FormEvent,
  type HTMLAttributes,
} from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { LoginButton } from "../LoginButton";
import styles from "./LoginBlock.module.css";

export interface LoginBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Heading shown at the top. Figma sample: "Welcome to Cara". */
  title?: string;
  /** Fires when the user submits the email/password form. Wire your auth call here. */
  onSubmit?: (email: string, password: string) => void;
  /** SSO callbacks. The Google / Microsoft buttons are always rendered (per Figma);
   *  if you omit a handler the button no-ops on click. */
  onGoogleLogin?: () => void;
  onMicrosoftLogin?: () => void;
  /** Link targets. */
  forgotPasswordHref?: string;
  eulaHref?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Login page block (Figma 406:1759). Composes Input × 2, Button, LoginButton ×2.
 * The primary Login button shows the disabled / "sleep" state until both email
 * and password have a value — matches the Figma rendering literally.
 */
export const LoginBlock = forwardRef<HTMLDivElement, LoginBlockProps>(function LoginBlock(
  {
    title = "Welcome to Cara",
    onSubmit,
    onGoogleLogin,
    onMicrosoftLogin,
    forgotPasswordHref = "#",
    eulaHref = "#",
    className,
    ...rest
  },
  ref,
) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState(false);
  const canSubmit = email.length > 0 && password.length > 0;

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;
    if (!isValidEmail(email)) {
      setEmailError(true);
      return;
    }
    setEmailError(false);
    onSubmit?.(email, password);
  };

  return (
    <div ref={ref} className={clsx(styles.root, className)} {...rest}>
      <h1 className={styles.title}>{title}</h1>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Input
          label="Enter your email"
          type="email"
          autoComplete="email"
          placeholder="Ex: johny.campell@socialtalent.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(false);
          }}
          error={emailError}
          hint={emailError ? "Please enter a valid email address" : undefined}
        />
        <Input
          label="Enter your password"
          type="password"
          autoComplete="current-password"
          placeholder="Ex: KkrtAmBJU0!@"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!canSubmit}
          className={styles.submit}
        >
          Login
        </Button>
      </form>

      <a className={clsx(styles.forgot, styles.link)} href={forgotPasswordHref}>
        Forgot your password?
      </a>

      <p className={styles.eula}>
        By proceeding, you agree to the{" "}
        <a className={styles.link} href={eulaHref}>
          End User Licence Agreement
        </a>
      </p>

      <div className={styles.sso}>
        <LoginButton provider="google" onClick={onGoogleLogin} />
        <LoginButton provider="microsoft" onClick={onMicrosoftLogin} />
      </div>
    </div>
  );
});
