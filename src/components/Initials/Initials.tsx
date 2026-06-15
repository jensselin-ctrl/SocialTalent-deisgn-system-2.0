import { forwardRef, type HTMLAttributes } from "react";
import styles from "./Initials.module.css";

export interface InitialsProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /**
   * Explicit initials to render (e.g. "SD"). Takes precedence over `name`.
   * Trimmed and upper-cased; rendered as-is (supply at most two characters).
   */
  initials?: string;
  /**
   * Full name to derive initials from when `initials` isn't given. Uses the
   * first letter of the first and last whitespace-separated word
   * (e.g. "Sarah Davies" → "SD", "Cher" → "C").
   */
  name?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/** Derive up to two upper-cased initials from a full name. */
function deriveInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0]!.charAt(0).toUpperCase();
  return (words[0]!.charAt(0) + words[words.length - 1]!.charAt(0)).toUpperCase();
}

/**
 * Initials avatar — a 34×34 rounded square showing a person's initials.
 * Mirrors the Figma "Initials" symbol (494:1443 Default / 494:1447 Hover):
 * emerald background, white body/sm label, hover → forest. Reuses the
 * button-primary color tokens, so dark mode (Lime on Ocean) resolves
 * automatically.
 *
 * Purely presentational — supply `aria-label` (or wrap in an element with
 * one) so screen readers announce who it represents.
 */
export const Initials = forwardRef<HTMLSpanElement, InitialsProps>(function Initials(
  { initials, name, className, ...rest },
  ref,
) {
  const display = (initials ?? (name ? deriveInitials(name) : "")).trim().toUpperCase();
  return (
    <span ref={ref} className={clsx(styles.root, className)} {...rest}>
      {display}
    </span>
  );
});
