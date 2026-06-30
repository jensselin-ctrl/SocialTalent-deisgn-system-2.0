import { forwardRef, type HTMLAttributes } from "react";
import { Icon, type IconName } from "../Icon";
import styles from "./SuccessBadge.module.css";

export interface SuccessBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Glyph shown inside the badge. Defaults to "check". */
  icon?: IconName;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Success badge — the circular primary-green badge with a check glyph (Figma
 * "Cuccess component" 590:1938). A 14px glyph (inheriting `button/primary/text`
 * via currentColor, with a subtle drop-shadow) on a `button/primary/bg` circle
 * (`space/3` 8px padding → 30px). Mode-aware (emerald → lime, white check →
 * dark) with no new tokens. Composed by `PopupMessage`; usable standalone.
 *
 * Decorative by default (`aria-hidden`) — the accompanying text carries meaning.
 * Override by passing `aria-hidden={false}` + `role`/`aria-label`.
 */
export const SuccessBadge = forwardRef<HTMLSpanElement, SuccessBadgeProps>(function SuccessBadge(
  { icon = "check", className, ...rest },
  ref,
) {
  return (
    <span ref={ref} className={clsx(styles.badge, className)} aria-hidden {...rest}>
      <Icon name={icon} size={14} className={styles.check} />
    </span>
  );
});
