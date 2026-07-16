import { forwardRef, useLayoutEffect, useRef, type HTMLAttributes, type ReactNode, type Ref } from "react";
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

const setRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
};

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
  const innerRef = useRef<HTMLDivElement | null>(null);

  // Hug wrapped text. `width: max-content` capped by `max-width` leaves the
  // box at the cap once the text wraps, with dead space after the longest
  // line — and CSS alone cannot shrink a box to its wrapped content
  // (`text-wrap: balance` rebalances lines but keeps the cap width). So:
  // measure the rendered line boxes and, only when the content actually
  // wrapped, pin the width to the longest line plus horizontal padding.
  // Setting width to the longest line cannot change the wrap points, so one
  // pass is stable.
  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.width = "";
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
    // Group inline fragments into lines by their top edge (rich content can
    // produce several rects per line).
    const lines = new Map<number, { left: number; right: number }>();
    for (const r of rects) {
      const key = Math.round(r.top);
      const line = lines.get(key);
      if (line) {
        line.left = Math.min(line.left, r.left);
        line.right = Math.max(line.right, r.right);
      } else {
        lines.set(key, { left: r.left, right: r.right });
      }
    }
    if (lines.size > 1) {
      const longest = Math.max(...[...lines.values()].map((l) => l.right - l.left));
      const cs = getComputedStyle(el);
      const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      el.style.width = `${Math.ceil(longest + pad)}px`;
    }
  }, [children, size]);

  return (
    <div
      ref={(node) => {
        innerRef.current = node;
        setRef(ref, node);
      }}
      role="tooltip"
      className={clsx(styles.tooltip, styles[size], className)}
      {...rest}
    >
      {children}
    </div>
  );
});
