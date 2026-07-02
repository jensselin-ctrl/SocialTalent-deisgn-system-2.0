import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../../Icons/icons.generated";
import styles from "./PlaybookOption.module.css";

export type PlaybookOptionVariant = "featured" | "small";
export type PlaybookOptionScheme = 1 | 2 | 3;

export interface PlaybookOptionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  /** `"featured"` (large, vertical) or `"small"` (compact, horizontal). Defaults to `"featured"`. */
  variant?: PlaybookOptionVariant;
  /**
   * Gradient colour scheme for the `featured` variant (Figma "Featured 1/2/3"):
   * `1` emerald→leaf, `2` forest→emerald, `3` ocean→forest. Defaults to `1`.
   * Ignored by `small`.
   */
  scheme?: PlaybookOptionScheme;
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
 * blocks" (512:2131). Two variants:
 * - `featured` — brand-gradient card (three `scheme`s: emerald→leaf,
 *   forest→emerald, ocean→forest), white text, leaf badge with white glyph;
 *   on hover the gradient flips direction, the badge turns neutral-75 and an
 *   arrow reveals top-right.
 * - `small` — white horizontal row, neutral badge, accent/sm title; on hover
 *   the bg/badge shift a step darker.
 *
 * Renders as a `<button>`, so wire selection via `onClick`.
 */
export const PlaybookOption = forwardRef<HTMLButtonElement, PlaybookOptionProps>(
  function PlaybookOption(
    { variant = "featured", scheme = 1, icon, title, description, className, type = "button", ...rest },
    ref,
  ) {
    // Featured badge glyph is 20px (44px circle); small is 16px (40px circle).
    const badge = (
      <span className={styles.badge}>
        <Icon name={icon} size={variant === "small" ? 16 : 20} className={styles.glyph} decorative />
      </span>
    );

    return (
      <button
        ref={ref}
        type={type}
        className={clsx(
          styles.root,
          styles[variant],
          variant === "featured" && styles[`scheme${scheme}`],
          className,
        )}
        {...rest}
      >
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
