import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon";
import styles from "./RequirementItem.module.css";

export interface RequirementItemProps extends HTMLAttributes<HTMLSpanElement> {
  /** Whether the requirement is met. `false` (default) shows a red X; `true` shows a green check. */
  met?: boolean;
  /** Label text describing the requirement (e.g. "At least 8 characters long"). */
  children: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Single requirement row: status icon + label (Figma 438:737).
 * Used to surface validation criteria like password rules — pair multiple
 * instances in a list, flipping `met` as the user's input satisfies each rule.
 */
export const RequirementItem = forwardRef<HTMLSpanElement, RequirementItemProps>(
  function RequirementItem({ met = false, children, className, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={clsx(styles.root, met ? styles.met : styles.unmet, className)}
        {...rest}
      >
        <Icon name={met ? "check" : "x"} size={12} className={styles.icon} />
        <span className={styles.label}>{children}</span>
      </span>
    );
  },
);
