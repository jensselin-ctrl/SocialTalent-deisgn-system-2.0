import {
  forwardRef,
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ScrollArea } from "../ScrollArea";
import styles from "./Modal.module.css";

export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Whether the modal is shown. */
  open: boolean;
  /** Called on Escape, overlay click, or a header close button. */
  onClose: () => void;
  /** Fixed header region — e.g. `<PreviewHeader … onClose={onClose} />`. */
  header?: ReactNode;
  /** Fixed footer region — e.g. a `<ChatInput />`. */
  footer?: ReactNode;
  /** Scrollable body content. */
  children?: ReactNode;
  /** Accessible name (when no visible heading is referenced). */
  "aria-label"?: string;
  /** id of the element that labels the dialog. */
  "aria-labelledby"?: string;
  /** Centre the body/footer content at this width (Figma popup uses 642). */
  contentWidth?: number | string;
  /** Panel size — Figma popup is 900×810. */
  width?: number | string;
  height?: number | string;
  /** Close when the scrim is clicked. Default true. */
  closeOnOverlayClick?: boolean;
  /** Close on the Escape key. Default true. */
  closeOnEscape?: boolean;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Centred modal dialog — the Figma "Company guidelines popup" shell (550:2277).
 * A scrim over a rounded (radius/2xl) white panel with a fixed `header`, a
 * scrollable body (`children` in a `ScrollArea`), and a fixed `footer`. Compose
 * the contents from existing components (PreviewHeader + close, GeneratedSection,
 * ChatInput).
 *
 * A11y: `role="dialog"` + `aria-modal`; focus moves into the panel on open and
 * is restored on close; Tab is trapped; Escape and scrim-click close; body
 * scroll is locked while open. Provide `aria-label` (or `aria-labelledby`).
 */
export const Modal = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  {
    open,
    onClose,
    header,
    footer,
    children,
    contentWidth,
    width = 900,
    height = 810,
    closeOnOverlayClick = true,
    closeOnEscape = true,
    className,
    style,
    ...rest
  },
  ref,
) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    // Move focus into the dialog — onto the panel itself, not the first control,
    // so we don't auto-ring (or risk Enter-activating) the primary CTA. The
    // trap below keeps subsequent Tabbing inside.
    panel?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (closeOnEscape && e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === "Tab" && panel) {
        const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (el) => el.offsetParent !== null,
        );
        if (items.length === 0) {
          e.preventDefault();
          panel.focus();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose, closeOnEscape]);

  if (!open || typeof document === "undefined") return null;

  const innerStyle: CSSProperties | undefined = contentWidth
    ? { maxWidth: contentWidth, marginInline: "auto", width: "100%" }
    : undefined;

  return createPortal(
    <div
      className={styles.overlay}
      onMouseDown={(e) => {
        if (closeOnOverlayClick && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={(node) => {
          panelRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className={clsx(styles.panel, className)}
        style={{ width, height, ...style }}
        {...rest}
      >
        {header != null && <div className={styles.header}>{header}</div>}
        <ScrollArea size="default" className={styles.body}>
          <div className={styles.bodyInner} style={innerStyle}>
            {children}
          </div>
        </ScrollArea>
        {footer != null && (
          <div className={styles.footer}>
            <div className={styles.footerInner} style={innerStyle}>
              {footer}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
});
