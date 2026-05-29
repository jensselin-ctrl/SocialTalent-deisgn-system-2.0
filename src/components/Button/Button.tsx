import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../../Icons/icons.generated";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "stop";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icon shown before the label. */
  startIcon?: IconName;
  /** Icon shown after the label. */
  endIcon?: IconName;
  /** Render an icon-only button (square unless `round`). Ignores children. */
  iconOnly?: IconName;
  /** When true with `iconOnly`, the button becomes a circle. */
  round?: boolean;
  /** Accessible label. Required when `iconOnly` is set. */
  "aria-label"?: string;
  children?: ReactNode;
}

const clsx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    startIcon,
    endIcon,
    iconOnly,
    round = false,
    className,
    type = "button",
    children,
    ...rest
  },
  ref,
) {
  const isIconOnly = Boolean(iconOnly);

  return (
    <button
      ref={ref}
      type={type}
      className={clsx(
        styles.button,
        styles[size],
        styles[variant],
        isIconOnly && styles.iconOnly,
        round && styles.round,
        className,
      )}
      {...rest}
    >
      {isIconOnly ? (
        <Icon name={iconOnly!} className={styles.iconGlyph} decorative />
      ) : (
        <>
          {startIcon && <Icon name={startIcon} className={styles.iconGlyph} decorative />}
          {children}
          {endIcon && <Icon name={endIcon} className={styles.iconGlyph} decorative />}
        </>
      )}
    </button>
  );
});
