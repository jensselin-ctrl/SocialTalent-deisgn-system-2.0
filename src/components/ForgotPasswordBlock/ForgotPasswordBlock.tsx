import {
  forwardRef,
  useState,
  type FormEvent,
  type HTMLAttributes,
} from "react";
import { Button } from "../Button";
import { Icon } from "../Icon";
import { Input } from "../Input";
import styles from "./ForgotPasswordBlock.module.css";

export interface ForgotPasswordBlockProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Heading shown at the top. Figma sample: "Forgot your password?". */
  title?: string;
  /** Fires when the user submits a valid email. Wire your password-reset call here. */
  onSubmit?: (email: string) => void;
  /** Fires when the user clicks the "Go back" ghost button. */
  onGoBack?: () => void;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Password-reset entry block (Figma 434:484 — "forrgot password" variant of LoginBlock).
 * Single email field + primary "Request new password" submit, plus a "Go back"
 * ghost button to return to the login flow.
 *
 * Internal behaviour beyond Figma: email format is validated on submit using
 * the same regex as LoginBlock; invalid → field flips to error + hint state
 * and onSubmit does not fire.
 */
export const ForgotPasswordBlock = forwardRef<HTMLDivElement, ForgotPasswordBlockProps>(
  function ForgotPasswordBlock(
    { title = "Forgot your password?", onSubmit, onGoBack, className, ...rest },
    ref,
  ) {
    const [email, setEmail] = useState("");
    const [emailErrorMsg, setEmailErrorMsg] = useState<string | null>(null);
    const canSubmit = email.length > 0;
    const emailError = emailErrorMsg !== null;

    const validateEmail = (value: string): string | null => {
      if (!value.includes("@")) return "Email is missing an '@'";
      const domain = value.split("@")[1] ?? "";
      if (!domain.includes(".")) return "Email is missing a domain extension (e.g. .com)";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address";
      return null;
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!canSubmit) return;
      const msg = validateEmail(email);
      if (msg) {
        setEmailErrorMsg(msg);
        return;
      }
      setEmailErrorMsg(null);
      onSubmit?.(email);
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
              if (emailErrorMsg) setEmailErrorMsg(null);
            }}
            onBlur={() => {
              if (email.length > 0) setEmailErrorMsg(validateEmail(email));
            }}
            error={emailError}
            hint={emailErrorMsg ?? undefined}
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!canSubmit}
            className={styles.submit}
          >
            Request new password
          </Button>
        </form>

        <button type="button" className={styles.goBack} onClick={onGoBack}>
          <Icon name="arrow-left" size={14} className={styles.goBackIcon} />
          Go back
        </button>
      </div>
    );
  },
);
