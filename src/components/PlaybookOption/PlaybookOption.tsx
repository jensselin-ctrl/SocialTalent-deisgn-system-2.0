import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../../Icons/icons.generated";
import styles from "./PlaybookOption.module.css";

export type PlaybookOptionVariant = "featured" | "small";

export interface PlaybookOptionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  /** `"featured"` (large, vertical) or `"small"` (compact, horizontal). Defaults to `"featured"`. */
  variant?: PlaybookOptionVariant;
  /** Icon glyph shown in the circular badge. */
  icon: IconName;
  /** Card title — heading/h6 (featured) or accent/sm (small). */
  title: ReactNode;
  /** Supporting copy — body/sm (featured) or body/xs (small). */
  description?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A selectable playbook-option card. Mirrors the Figma "Playbook option
 * blocks" (512:2130 / 523:720). Two variants:
 * - `featured` — grey card, leaf-green badge, h6 title; on hover the bg/badge
 *   shift green and an arrow reveals top-right.
 * - `small` — white horizontal row, frost badge, accent/sm title; on hover the
 *   bg/badge tint green.
 *
 * Renders as a `<button>`, so wire selection via `onClick`.
 */
export const PlaybookOption = forwardRef<HTMLButtonElement, PlaybookOptionProps>(
  function PlaybookOption(
    { variant = "featured", icon, title, description, className, type = "button", ...rest },
    ref,
  ) {
    // Featured badge glyph is 20px (44px circle); small is 16px (40px circle).
    const badge = (
      <span className={styles.badge}>
        <Icon name={icon} size={variant === "small" ? 16 : 20} className={styles.glyph} decorative />
      </span>
    );

    return (
      <button ref={ref} type={type} className={clsx(styles.root, styles[variant], className)} {...rest}>
        {variant === "small" ? (
          badge
        ) : (
          <div className={styles.header}>
            {badge}
            <Icon name="arrow-right" size={24} className={styles.arrow} decorative />
          </div>
        )}
        <div className={styles.text}>
          <p className={styles.title}>{title}</p>
          {description != null && <p className={styles.desc}>{description}</p>}
        </div>
        {variant === "small" && (
          <Icon name="arrow-right" size={12} className={styles.arrowSmall} decorative />
        )}
      </button>
    );
  },
);
