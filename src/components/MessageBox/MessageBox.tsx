import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import styles from "./MessageBox.module.css";

export interface MessageBoxProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Heading line (label/default — Medium 14/18). Omit for a body-only box. */
  title?: ReactNode;
  /** Message copy (body/sm — Regular 14/20). */
  children?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A subtle informational message card. Mirrors the Figma "Message box"
 * (`696:3877`, added 2026-07-15): `bg/subtle` surface, 16px padding,
 * `radius/lg` 8px, a `label/default` title over `body/sm` copy 4px apart,
 * both `text/primary`. Fills its container (the Figma instance is a 286px
 * example) — size it from the consumer. Mode-aware with no new tokens
 * (dark: brand-black surface, white text).
 */
export const MessageBox = forwardRef<HTMLDivElement, MessageBoxProps>(
  function MessageBox({ title, children, className, ...rest }, ref) {
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        {title != null && <p className={styles.title}>{title}</p>}
        {children != null && <p className={styles.body}>{children}</p>}
      </div>
    );
  },
);
