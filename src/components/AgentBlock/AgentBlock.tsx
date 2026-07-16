import {
  forwardRef,
  useCallback,
  useId,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Icon } from "../Icon";
import { TooltipTrigger, type TooltipPlacement } from "../Tooltip";
import styles from "./AgentBlock.module.css";

export interface AgentBlockProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Block heading (Figma accent/sm — DemiBold 14/18). */
  title: string;
  /** Optional info affordance — renders an `info` icon after the title that
   *  shows this content in a tooltip on hover/focus. Omit to hide the icon. */
  info?: ReactNode;
  /** Where the info tooltip appears. Defaults to `"top"` (the Figma/story
   *  default). The Tooltip has no viewport-collision logic, so pass `"right"`
   *  when the block sits near the top of the viewport — a top-placed bubble
   *  would render off-screen there. */
  infoPlacement?: TooltipPlacement;
  /** Controlled open state. Omit for uncontrolled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Body, revealed when open. */
  children?: ReactNode;
  /** Optional footer slot rendered below the body when open (e.g. the
   *  "Customisation saved" / Edit row on the "Make it yours" block). */
  footer?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Collapsible configuration card — the Figma "Agent blocks" shell (488:1325).
 * A header (title + optional info tooltip + chevron) toggles a body open/closed.
 * The body is fully slotted: compose it from existing components per block type
 * — `ToggleOptionChat` rows (Job post), `SearchBar` + option list (Model & data),
 * `ChatInput` (Make it yours). Borderless / transparent per Figma (24px padding,
 * 20px header→body gap); wrap it yourself if a surface is needed.
 *
 * The chevron is a labelled toggle `<button>` (right when closed, up when open);
 * the title is a second toggle button so the whole heading is clickable. The
 * info icon is its own tooltip button (kept out of the toggle buttons to avoid
 * nested interactives).
 */
export const AgentBlock = forwardRef<HTMLElement, AgentBlockProps>(function AgentBlock(
  { title, info, infoPlacement = "top", open: controlledOpen, defaultOpen, onOpenChange, children, footer, className, ...rest },
  ref,
) {
  const reactId = useId();
  const bodyId = `${reactId}-body`;

  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false);
  const open = isControlled ? controlledOpen : internalOpen;

  const toggle = useCallback(() => {
    const next = !open;
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  }, [open, isControlled, onOpenChange]);

  return (
    <section ref={ref} className={clsx(styles.root, className)} {...rest}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <button
            type="button"
            className={styles.titleToggle}
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={toggle}
          >
            {title}
          </button>
          {info != null && (
            <TooltipTrigger content={info} placement={infoPlacement} size="md">
              <button type="button" className={styles.infoButton} aria-label={`About ${title}`}>
                <Icon name="info" size={16} decorative />
              </button>
            </TooltipTrigger>
          )}
        </div>
        <button
          type="button"
          className={styles.chevron}
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={`${open ? "Collapse" : "Expand"} ${title}`}
          onClick={toggle}
        >
          <Icon
            name={open ? "dropdown-arrow-up" : "dropdown-arrow-right"}
            size={20}
            decorative
          />
        </button>
      </div>

      {open && (children != null || footer != null) && (
        <div id={bodyId} className={styles.region}>
          {children != null && <div className={styles.body}>{children}</div>}
          {footer != null && <div className={styles.footer}>{footer}</div>}
        </div>
      )}
    </section>
  );
});
