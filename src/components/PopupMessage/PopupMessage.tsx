import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { Icon, type IconName } from "../Icon";
import { SuccessBadge } from "../SuccessBadge";
import styles from "./PopupMessage.module.css";

export interface PopupMessageProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Bold heading line. Defaults to "Success!". */
  title?: ReactNode;
  /** Message body line (the "Semi Strong" text under the title). */
  children?: ReactNode;
  /** Badge glyph. Defaults to "check". */
  icon?: IconName;
  /** When provided, renders a trailing close (X) button wired to this handler. */
  onClose?: () => void;
  /** Accessible label for the close button. Defaults to "Dismiss". */
  closeLabel?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Popup message — the success notification card (Figma "Popup message" 590:2722).
 * A horizontal card: a circular success badge (primary-green with a check) + a
 * title ("Success!") and message line, with an optional trailing close button.
 * All colours are existing mode-aware tokens, so it flips correctly for dark
 * (bg → charcoal, badge → lime, text → white) with no new values.
 *
 * Rendered as a `role="status"` live region so the message is announced; the
 * close button (shown when `onClose` is set) is a labelled `<button>`. How the
 * card is positioned (inline, or a fixed toast) is left to the consumer.
 */
export const PopupMessage = forwardRef<HTMLDivElement, PopupMessageProps>(function PopupMessage(
  { title = "Success!", children, icon = "check", onClose, closeLabel = "Dismiss", className, ...rest },
  ref,
) {
  return (
    <div ref={ref} role="status" className={clsx(styles.root, className)} {...rest}>
      <div className={styles.main}>
        <SuccessBadge icon={icon} />
        <div className={styles.text}>
          <p className={styles.title}>{title}</p>
          {children != null && <p className={styles.message}>{children}</p>}
        </div>
      </div>
      {onClose && (
        <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel}>
          <Icon name="x" size={24} />
        </button>
      )}
    </div>
  );
});
