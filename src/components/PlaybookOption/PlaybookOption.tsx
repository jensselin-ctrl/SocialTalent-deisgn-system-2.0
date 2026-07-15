import { forwardRef, type ButtonHTMLAttributes, type ElementType, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../../Icons/icons.generated";
import { Pill } from "../Pill";
import styles from "./PlaybookOption.module.css";

export type PlaybookOptionVariant = "featured" | "small" | "connector";
export type PlaybookOptionScheme = 1 | 2 | 3;

export interface PlaybookOptionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  /**
   * `"featured"` (large gradient, vertical), `"small"` (compact, horizontal)
   * or `"connector"` (large white card with a `footer` row — Figma
   * "Connecters block"). Defaults to `"featured"`.
   */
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
  /**
   * "Coming soon" state (Figma `675:3389`, `small` only): a neutral Pill
   * sits below the description (16px under the text block, re-pulled
   * 2026-07-15), hover styles are suppressed, no reveal arrow, and the card
   * is inert (`aria-disabled` + click guard — same pattern as the
   * SidebarItem placeholder). Ignored by `featured`.
   */
  comingSoon?: boolean;
  /** Pill copy for the comingSoon state. Defaults to `"Coming soon"`. */
  comingSoonLabel?: ReactNode;
  /**
   * Bottom row of the `connector` variant (Figma "Connecters block"
   * `678:3775`): a 16px-gap flex row rendered below the text in both states —
   * compose it from a `Pill` (e.g. `variant="brand"` "Live") and 20px brand
   * `Icon`s (`microsoft-teams`, `zoom`, …). Rendered for any variant when set.
   */
  footer?: ReactNode;
  /**
   * Element or component to render as. Defaults to `"button"`. Pass `"a"` or a
   * router link (e.g. Next.js `Link`) together with `href` to make the card a
   * real link — full anchor semantics preserved. `type="button"` is only
   * applied when rendering a native button. Same pattern as `SidebarItem`.
   */
  as?: ElementType;
  /**
   * Link target, forwarded when `as` renders an anchor-like element. Always
   * stripped while `comingSoon` (an inert card never navigates).
   */
  href?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A selectable playbook-option card. Mirrors the Figma "Playbook option
 * blocks" (512:2131). Three variants:
 * - `featured` — brand-gradient card (three `scheme`s: emerald→leaf,
 *   forest→emerald, ocean→forest), white text, leaf badge with white glyph;
 *   on hover the gradient flips direction, the badge turns neutral-75 and an
 *   arrow reveals top-right.
 * - `small` — white horizontal row, neutral badge, accent/sm title; on hover
 *   the bg/badge shift a step darker.
 * - `connector` — the featured layout in the small-card colour family (white
 *   card, neutral badge, dark text) with a `footer` row for a status Pill +
 *   connector logos; on hover the bg/badge shift a step darker and the arrow
 *   reveals top-right (Figma "Connecters block", added 2026-07-15).
 *
 * Renders as a `<button>` by default — wire selection via `onClick`, or pass
 * `as` (+ `href`) to render a real link for router navigation, e.g.
 * `<PlaybookOption as={Link} href="/configure/job-post-writer" …/>`.
 */
export const PlaybookOption = forwardRef<HTMLElement, PlaybookOptionProps>(
  function PlaybookOption(
    {
      variant = "featured",
      scheme = 1,
      icon,
      title,
      description,
      comingSoon = false,
      comingSoonLabel = "Coming soon",
      footer,
      className,
      type = "button",
      onClick,
      as,
      href,
      ...rest
    },
    ref,
  ) {
    const isComingSoon = variant === "small" && comingSoon;
    const Comp = (as ?? "button") as ElementType;
    const isButton = Comp === "button";
    // Featured badge glyph is 20px (44px circle); small is 16px (40px circle).
    const badge = (
      <span className={styles.badge}>
        <Icon name={icon} size={variant === "small" ? 16 : 20} className={styles.glyph} decorative />
      </span>
    );

    return (
      <Comp
        ref={ref}
        type={isButton ? type : undefined}
        href={isComingSoon ? undefined : href}
        className={clsx(
          styles.root,
          styles[variant],
          variant === "featured" && styles[`scheme${scheme}`],
          isComingSoon && styles.comingSoon,
          className,
        )}
        aria-disabled={isComingSoon || undefined}
        onClick={isComingSoon ? undefined : onClick}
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
          {isComingSoon ? (
            <>
              <div className={styles.textInner}>
                <p className={styles.title}>{title}</p>
                {description != null && <p className={styles.desc}>{description}</p>}
              </div>
              <Pill variant="neutral">{comingSoonLabel}</Pill>
            </>
          ) : (
            <>
              <p className={styles.title}>{title}</p>
              {description != null && <p className={styles.desc}>{description}</p>}
            </>
          )}
        </div>
        {footer != null && <div className={styles.footerRow}>{footer}</div>}
        {variant === "small" && !isComingSoon && (
          <Icon name="arrow-right" size={12} className={styles.arrowSmall} decorative />
        )}
      </Comp>
    );
  },
);
