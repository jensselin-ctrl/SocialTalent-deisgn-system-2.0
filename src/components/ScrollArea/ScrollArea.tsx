import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import styles from "./ScrollArea.module.css";

export type ScrollAreaSize = "default" | "thin";

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** Track + thumb thickness. `default` = 4px, `thin` = 2px. */
  size?: ScrollAreaSize;
  children?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const MIN_THUMB = 20;

type ThumbState = { size: number; offset: number; visible: boolean };
const sameThumb = (a: ThumbState, b: ThumbState) =>
  a.visible === b.visible && a.size === b.size && a.offset === b.offset;

/**
 * Scrollable container with an always-visible custom scrollbar that matches
 * the Figma "Scroll bar" frame (142:1695). The native browser scrollbar is
 * hidden; a track + thumb overlay is rendered on the right edge (vertical)
 * and bottom edge (horizontal), sized and positioned in sync with scroll.
 *
 * Width/height of the root are the consumer's responsibility — set a
 * constrained size (e.g. `style={{ height: 320 }}`) for the scrollbar to appear.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { size = "default", className, children, style, ...rest },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

  const [thumbY, setThumbY] = useState<ThumbState>({ size: 0, offset: 0, visible: false });
  const [thumbX, setThumbX] = useState<ThumbState>({ size: 0, offset: 0, visible: false });

  const sync = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight, scrollLeft, scrollWidth, clientWidth } = el;

    // Vertical
    let nextY: ThumbState;
    if (scrollHeight > clientHeight + 1) {
      const ratio = clientHeight / scrollHeight;
      const sizeY = Math.max(MIN_THUMB, clientHeight * ratio);
      const maxOffsetY = clientHeight - sizeY;
      const scrollRatioY =
        scrollHeight === clientHeight ? 0 : scrollTop / (scrollHeight - clientHeight);
      nextY = { size: sizeY, offset: scrollRatioY * maxOffsetY, visible: true };
    } else {
      nextY = { size: 0, offset: 0, visible: false };
    }
    setThumbY((prev) => (sameThumb(prev, nextY) ? prev : nextY));

    // Horizontal
    let nextX: ThumbState;
    if (scrollWidth > clientWidth + 1) {
      const ratio = clientWidth / scrollWidth;
      const sizeX = Math.max(MIN_THUMB, clientWidth * ratio);
      const maxOffsetX = clientWidth - sizeX;
      const scrollRatioX =
        scrollWidth === clientWidth ? 0 : scrollLeft / (scrollWidth - clientWidth);
      nextX = { size: sizeX, offset: scrollRatioX * maxOffsetX, visible: true };
    } else {
      nextX = { size: 0, offset: 0, visible: false };
    }
    setThumbX((prev) => (sameThumb(prev, nextX) ? prev : nextX));
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    // Initial sync
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    if (el.firstElementChild instanceof Element) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [sync]);

  return (
    <div
      ref={rootRef}
      className={clsx(styles.root, styles[size], className)}
      style={style}
      {...rest}
    >
      {/* When the region actually scrolls, make it keyboard-focusable so it can
          be scrolled with arrow keys (satisfies axe `scrollable-region-focusable`). */}
      <div
        ref={viewportRef}
        className={styles.viewport}
        tabIndex={thumbY.visible || thumbX.visible ? 0 : undefined}
      >
        {children}
      </div>
      {thumbY.visible && (
        <div className={styles.trackY} aria-hidden>
          <div
            className={styles.thumbY}
            style={{ height: thumbY.size, top: thumbY.offset }}
          />
        </div>
      )}
      {thumbX.visible && (
        <div className={styles.trackX} aria-hidden>
          <div
            className={styles.thumbX}
            style={{ width: thumbX.size, left: thumbX.offset }}
          />
        </div>
      )}
    </div>
  );
});
