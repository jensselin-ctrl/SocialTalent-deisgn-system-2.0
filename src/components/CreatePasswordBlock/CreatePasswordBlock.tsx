import {
  forwardRef,
  useState,
  type FormEvent,
  type HTMLAttributes,
} from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { RequirementItem } from "../RequirementItem";
import styles from "./CreatePasswordBlock.module.css";

export interface CreatePasswordBlockProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Heading shown at the top. Figma sample: "Create new password". */
  title?: string;
  /** Submit label. Figma sample: "Login". */
  submitLabel?: string;
  /** Fires once the user submits a password that satisfies every rule
   *  AND matches the confirmation field. */
  onSubmit?: (password: string) => void;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/** The five rules visible in Figma 438:782 ("Create new password entered"). */
const RULES = [
  { label: "At least 8 characters long",    test: (p: string) => p.length >= 8 },
  { label: "At least one lower case letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "At least one number",            test: (p: string) => /[0-9]/.test(p) },
  { label: "At least one capital letter",    test: (p: string) => /[A-Z]/.test(p) },
  { label: "At least one special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const;

/**
 * Reset / create-password block (Figma 438:552 + 438:782).
 * Two password fields + a live 5-rule requirement grid + a Login button that
 * stays in the disabled "sleep" state until every rule passes and the two
 * fields match.
 *
 * Internal behaviour beyond Figma: the requirement checks are live and run
 * inside this component (length, lowercase, uppercase, digit, non-alphanumeric).
 * The rules grid stays hidden until the user starts typing in the new-password
 * field — matching Figma's "start" frame — and then flips into the "entered"
 * frame as soon as the field is non-empty.
 */
export const CreatePasswordBlock = forwardRef<HTMLDivElement, CreatePasswordBlockProps>(
  function CreatePasswordBlock(
    { title = "Create new password", submitLabel = "Login", onSubmit, className, ...rest },
    ref,
  ) {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");

    const ruleStates = RULES.map((r) => ({ label: r.label, met: r.test(password) }));
    const allRulesMet = ruleStates.every((r) => r.met);
    const passwordsMatch = confirm.length > 0 && password === confirm;
    const confirmMismatch = confirm.length > 0 && password !== confirm;
    const canSubmit = allRulesMet && passwordsMatch;

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!canSubmit) return;
      onSubmit?.(password);
    };

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <h1 className={styles.title}>{title}</h1>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Input
            label="Enter new password"
            type="password"
            autoComplete="new-password"
            placeholder="Ex: KkrtAmBJU0!@"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            placeholder="Ex: KkrtAmBJU0!@"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={confirmMismatch}
            hint={confirmMismatch ? "Passwords do not match" : undefined}
          />

          {password.length > 0 && (
            <ul className={styles.rules}>
              {ruleStates.map((r) => (
                <li key={r.label} className={styles.rule}>
                  <RequirementItem met={r.met}>{r.label}</RequirementItem>
                </li>
              ))}
            </ul>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!canSubmit}
            className={styles.submit}
          >
            {submitLabel}
          </Button>
        </form>
      </div>
    );
  },
);
