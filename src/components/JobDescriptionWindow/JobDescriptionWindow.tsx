import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { ScrollArea } from "../ScrollArea";
import { LogoLoop } from "../LogoLoop";
import { ThinkingAgent } from "../ThinkingAgent/ThinkingAgent";
import styles from "./JobDescriptionWindow.module.css";

export type JobDescriptionWindowState = "ready" | "thinking" | "empty";

export interface JobDescriptionWindowProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Which state to render. `ready` (default) shows the scrollable description;
   *  `thinking` shows a centred animated logo; `empty` shows a centred message. */
  state?: JobDescriptionWindowState;
  /** Slot above the title inside the scrollable column, 48px from the content
   *  below (Figma "Interview plan" `637:5377` puts the rounds `SegmentedToggle`
   *  here). Only rendered in the `ready` state. */
  toolbar?: ReactNode;
  /** Text-column width override. Omit to keep the classic 642px outer column
   *  (Figma `501:2961`); the "Interview plan" variant authors a **672px text
   *  column** — pass `contentWidth={672}` and the 24px side paddings are added
   *  on top, so the number is the true text width. */
  contentWidth?: number;
  /** Role title (Figma `heading/h2` — DemiBold 30/36). Rendered as `<h2>`. */
  title?: ReactNode;
  /** Sub-line under the title (Figma `body/xs` — e.g. "London HQ · Full time"). */
  subtitle?: ReactNode;
  /** The job-description body. Style with prose markup — `<h3>` section
   *  headings (18/26), `<h4>` sub-headings (16/22), `<p>` body (16/24),
   *  `<ul>/<li>` bullet lists, and `<p data-goal>` goal lines (body/sm 14/20,
   *  flush under their heading — Figma "Interview plan" "(Goal: …)" rows) —
   *  the `.prose` styles map these to the Figma ramp. Non-prose nodes (e.g.
   *  a `ScoringRubric`) pass through unstyled, so sections can be stacked in
   *  plain wrapper divs. */
  children?: ReactNode;
  /** Message for the `empty` state. Default "Please select role to see preview". */
  emptyLabel?: ReactNode;
  /** Accessible label announced for the `thinking` state. */
  thinkingLabel?: string;
  /**
   * Visible status line under the thinking logo ("Reading content…"),
   * rendered with the ThinkingAgent label treatment — typed out character
   * by character with the gradient shimmer sweeping in time (the same line
   * PageLoader's `statusText` shows). Changing the string retypes it, so a
   * consumer can stage progress copy over a long generation ("Reading
   * content…" → "Preparing job post…" → "Almost done…"). Announced by
   * the thinking state's `role="status"` region.
   */
  thinkingStatusText?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * The job-description preview panel — Figma "Jobdiscription window" (501:2962).
 * A white, rounded (radius/2xl) surface with three states:
 * - `ready`: a `ScrollArea` (4px scrollbar, inset 8px from the edge per Figma)
 *   wrapping the title + subtitle and a prose body.
 * - `thinking`: a centred `LogoLoop` (animated) while the description generates.
 * - `empty`: a centred prompt ("Please select role to see preview").
 *
 * The panel fills its container — give it a constrained height (e.g.
 * `style={{ height: 720 }}`) so the scroll/centring work.
 */
export const JobDescriptionWindow = forwardRef<HTMLElement, JobDescriptionWindowProps>(
  function JobDescriptionWindow(
    {
      state = "ready",
      toolbar,
      contentWidth,
      title,
      subtitle,
      children,
      emptyLabel = "Please select role to see preview",
      thinkingLabel = "Generating preview",
      thinkingStatusText,
      className,
      ...rest
    },
    ref,
  ) {
    return (
      <section ref={ref} className={clsx(styles.root, className)} {...rest}>
        {state === "ready" && (
          <ScrollArea size="default" className={styles.scroll}>
            <article
              className={styles.content}
              style={
                contentWidth != null
                  ? // contentWidth is the true text width; the 24px side
                    // paddings are added on top (border-box).
                    { maxWidth: `calc(${contentWidth}px + 2 * var(--space-7))` }
                  : undefined
              }
            >
              {toolbar != null && <div className={styles.toolbar}>{toolbar}</div>}
              {(title != null || subtitle != null) && (
                <header className={styles.head}>
                  {title != null && <h2 className={styles.title}>{title}</h2>}
                  {subtitle != null && <p className={styles.subtitle}>{subtitle}</p>}
                </header>
              )}
              {children != null && <div className={styles.prose}>{children}</div>}
            </article>
          </ScrollArea>
        )}

        {state === "thinking" && (
          <div className={styles.center} role="status" aria-label={thinkingLabel}>
            <LogoLoop size="lg" />
            {thinkingStatusText != null && (
              <>
                {/* key: a new string remounts the agent, so staged copy
                    retypes from the first character. aria-hidden: the typed
                    fragment would announce per character — the sr-only span
                    below announces each stage once via the status region. */}
                <ThinkingAgent
                  key={thinkingStatusText}
                  logo={false}
                  label={thinkingStatusText}
                  typewriter
                  aria-hidden="true"
                />
                <span className={styles.srOnly}>{thinkingStatusText}</span>
              </>
            )}
          </div>
        )}

        {state === "empty" && (
          <div className={styles.center}>
            <p className={styles.emptyLabel}>{emptyLabel}</p>
          </div>
        )}
      </section>
    );
  },
);
