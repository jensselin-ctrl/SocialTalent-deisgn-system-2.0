import { forwardRef, type HTMLAttributes } from "react";
import styles from "./CountBadge.module.css";

export interface CountBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The number to display. Values above `max` render as `${max}+`. */
  count: number;
  /** Upper bound before the badge shows as `${max}+`. Defaults to 9 (Figma uses "9+"). */
  max?: number;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Small lime pill used to surface a count next to a label (e.g. number of
 * selected filters on a Dropdown trigger). Mirrors the Figma "Numpers of
 * component" symbol (182:273): 20×20, lime background, label/xs Medium.
 *
 * The badge is purely visual — supply `aria-label` (or wrap in an element
 * with one) so screen readers announce what the count refers to.
 */
export const CountBadge = forwardRef<HTMLSpanElement, CountBadgeProps>(function CountBadge(
  { count, max = 9, className, ...rest },
  ref,
) {
  const display = count > max ? `${max}+` : String(count);
  return (
    <span ref={ref} className={clsx(styles.root, className)} {...rest}>
      {display}
    </span>
  );
});
