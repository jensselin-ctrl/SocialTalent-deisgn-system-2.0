import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import styles from "./Tooltip.module.css";

export type TooltipSize = "sm" | "md";

export interface TooltipProps extends HTMLAttributes<HTMLDivElement> {
  /** Visual scale. `md` (default) = label/default 14/18 Medium, padding 12×16, radius 12, max-w 280.
   *  `sm` = body/xs 12/16 Regular, padding 4×8, radius 4, max-w 200. */
  size?: TooltipSize;
  children?: ReactNode;
}

const clsx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

/**
 * Presentational tooltip bubble. Positioning, hover/focus triggers, and `aria-describedby`
 * wiring are the consumer's responsibility — pair with Floating UI or the native popover API.
 *
 * Renders with `role="tooltip"` so screen readers announce it when referenced by id.
 */
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  { size = "md", className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} role="tooltip" className={clsx(styles.tooltip, styles[size], className)} {...rest}>
      {children}
    </div>
  );
});
