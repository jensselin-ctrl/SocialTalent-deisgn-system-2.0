import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Tooltip, type TooltipSize } from "./Tooltip";
import wrapStyles from "./TooltipTrigger.module.css";

export type TooltipPlacement = "top" | "right";

export interface TooltipTriggerProps {
  /** Tooltip text or rich content. */
  content: ReactNode;
  /** Where the tooltip appears relative to the trigger. Defaults to `"top"`. */
  placement?: TooltipPlacement;
  /** Tooltip visual scale (forwarded to <Tooltip>). Defaults to `"md"`. */
  size?: TooltipSize;
  /** Delay before showing, in ms. Defaults to 200. */
  openDelay?: number;
  /** Delay before hiding, in ms. Defaults to 0. */
  closeDelay?: number;
  /** The element that triggers the tooltip — exactly one ReactElement. */
  children: ReactElement<{
    "aria-describedby"?: string;
    onMouseEnter?: (e: React.MouseEvent) => void;
    onMouseLeave?: (e: React.MouseEvent) => void;
    onFocus?: (e: React.FocusEvent) => void;
    onBlur?: (e: React.FocusEvent) => void;
    onKeyDown?: (e: React.KeyboardEvent) => void;
  }>;
}

const GAP = 8; // px between trigger and tooltip (matches Figma)

/**
 * Wraps a single trigger element. Shows the tooltip on hover and focus, hides on
 * mouse-leave / blur / Escape. Positioning is fixed by `placement` — no viewport
 * collision logic. Use `placement="right"` for icon-only buttons sitting tight
 * against a screen edge (e.g. sidebar items); `placement="top"` for inline ones.
 *
 * The tooltip is rendered in a portal (fixed-positioned from the trigger's rect)
 * so it is never clipped by an ancestor's `overflow: hidden` — e.g. inside a
 * Modal panel or a ScrollArea. Position re-syncs on scroll/resize while open.
 */
export function TooltipTrigger({
  content,
  placement = "top",
  size = "md",
  openDelay = 200,
  closeDelay = 0,
  children,
}: TooltipTriggerProps) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; transform: string } | null>(null);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimer.current)  clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const show = useCallback(() => {
    clearTimers();
    openTimer.current = setTimeout(() => setOpen(true), openDelay);
  }, [openDelay, clearTimers]);

  const hide = useCallback(() => {
    clearTimers();
    closeTimer.current = setTimeout(() => setOpen(false), closeDelay);
  }, [closeDelay, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Position the portaled tooltip from the trigger's rect; keep it in sync.
  const updatePosition = useCallback(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (placement === "right") {
      setCoords({ top: r.top + r.height / 2, left: r.right + GAP, transform: "translateY(-50%)" });
    } else {
      setCoords({ top: r.top - GAP, left: r.left + r.width / 2, transform: "translate(-50%, -100%)" });
    }
  }, [placement]);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  const onlyChild = Children.only(children);
  if (!isValidElement(onlyChild)) {
    throw new Error("<TooltipTrigger> expects exactly one ReactElement child.");
  }

  const trigger = cloneElement(onlyChild, {
    "aria-describedby": open ? tooltipId : onlyChild.props["aria-describedby"],
    onMouseEnter: (e: React.MouseEvent) => {
      onlyChild.props.onMouseEnter?.(e);
      show();
    },
    onMouseLeave: (e: React.MouseEvent) => {
      onlyChild.props.onMouseLeave?.(e);
      hide();
    },
    onFocus: (e: React.FocusEvent) => {
      onlyChild.props.onFocus?.(e);
      show();
    },
    onBlur: (e: React.FocusEvent) => {
      onlyChild.props.onBlur?.(e);
      hide();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      onlyChild.props.onKeyDown?.(e);
      if (e.key === "Escape" && open) hide();
    },
  });

  const floaterStyle: CSSProperties | undefined = coords
    ? { position: "fixed", top: coords.top, left: coords.left, transform: coords.transform }
    : undefined;

  return (
    <span ref={wrapperRef} className={wrapStyles.wrapper}>
      {trigger}
      {open && coords && typeof document !== "undefined" &&
        createPortal(
          <div className={wrapStyles.floater} style={floaterStyle}>
            <Tooltip id={tooltipId} size={size}>
              {content}
            </Tooltip>
          </div>,
          document.body,
        )}
    </span>
  );
}
