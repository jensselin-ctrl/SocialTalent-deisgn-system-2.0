import { forwardRef, useLayoutEffect, useRef, type HTMLAttributes } from "react";
import styles from "./Cascade.module.css";

export interface CascadeProps extends HTMLAttributes<HTMLDivElement> {
  /** Delay between consecutive elements. Defaults to 60ms. */
  stepMs?: number;
  /** Per-element drop duration. Defaults to 420ms. */
  durationMs?: number;
  /** Starting offset of the drop. Defaults to -60 (falls from above). */
  fromY?: number;
  /**
   * Which descendants cascade, as a CSS selector scoped to this container.
   * Elements animate in document order (element N delays N × stepMs).
   * Defaults to `":scope > *"` (direct children). The login pages pass a
   * deeper selector to reach the leaves inside LoginBlock et al.
   */
  selector?: string;
}

/**
 * Waterfall mount cascade (code-side — no Figma spec): each matched element
 * falls from `fromY` to rest over `durationMs` with a smooth ease-out
 * (cubic-bezier(0.22, 1, 0.36, 1), no overshoot), staggered `stepMs` apart in
 * document order. Extracted from the login prototypes' waterfall.
 *
 * Plays on mount — remount (e.g. a `key` change) replays it. Delays are
 * assigned in a pre-paint layout effect, so there is no flash of the final
 * state. Under `prefers-reduced-motion` content just appears in place.
 */
export const Cascade = forwardRef<HTMLDivElement, CascadeProps>(function Cascade(
  { stepMs = 60, durationMs = 420, fromY = -60, selector = ":scope > *", style, className, children, ...rest },
  ref,
) {
  const inner = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = inner.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const leaves = root.querySelectorAll<HTMLElement>(selector);
    leaves.forEach((leaf, i) => {
      leaf.classList.add(styles.leaf);
      leaf.style.animationDelay = `${i * stepMs}ms`;
    });
    return () => {
      leaves.forEach((leaf) => {
        leaf.classList.remove(styles.leaf);
        leaf.style.removeProperty("animation-delay");
      });
    };
  }, [selector, stepMs]);

  return (
    <div
      ref={(node) => {
        inner.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={className}
      style={{
        ...style,
        ["--cascade-duration" as string]: `${durationMs}ms`,
        ["--cascade-from" as string]: `${fromY}px`,
      }}
      {...rest}
    >
      {children}
    </div>
  );
});
