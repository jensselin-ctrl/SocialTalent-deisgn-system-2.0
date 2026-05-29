import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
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

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Wraps a single trigger element. Shows the tooltip on hover and focus, hides on
 * mouse-leave / blur / Escape. Positioning is fixed by `placement` — no viewport
 * collision logic. Use `placement="right"` for icon-only buttons sitting tight
 * against a screen edge (e.g. sidebar items); `placement="top"` for inline ones.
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

  return (
    <span className={wrapStyles.wrapper}>
      {trigger}
      {open && (
        <div className={clsx(wrapStyles.floater, wrapStyles[placement])}>
          <Tooltip id={tooltipId} size={size}>
            {content}
          </Tooltip>
        </div>
      )}
    </span>
  );
}
