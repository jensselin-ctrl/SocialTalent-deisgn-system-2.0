import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { ScrollArea } from "../ScrollArea";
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
  /** Accessible label for the `thinking` state's status region. */
  thinkingLabel?: string;
  /**
   * Staged progress copy for the `thinking` state, played once through the
   * vertical `ThinkingAgent` (Figma `501:2963` → `1098:1908`): each step is
   * typed out with the shimmer, held, cleared, then the next is typed. The
   * last step does not loop — it stays on screen until the state changes,
   * so it only shows on a long generation. Defaults to
   * `DEFAULT_THINKING_TASKS`. Ignored when `thinkingStatusText` is set.
   */
  thinkingTasks?: string[];
  /**
   * A single consumer-driven status line instead of `thinkingTasks`. Typed
   * out once; changing the string retypes it, for consumers that track real
   * generation progress themselves.
   */
  thinkingStatusText?: string;
}

/** Default staged copy for the `thinking` state. */
export const DEFAULT_THINKING_TASKS = [
  "Reading document...",
  "Preparing job post...",
  "Finishing up...",
];

/** Staged-task pacing, tighter than ThinkingAgent's chat defaults (1600 / 2500)
 *  so all three default steps land inside a ~4s generation: each step types
 *  (~0.5s), holds 800ms, then a 300ms blank beat — step 3 is on screen by ~3.7s. */
const THINKING_TASK_HOLD_MS = 800;
const THINKING_TASK_GAP_MS = 300;

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * The job-description preview panel — Figma "Jobdiscription window" (501:2962).
 * A white, rounded (radius/2xl) surface with three states:
 * - `ready`: a `ScrollArea` (4px scrollbar, inset 8px from the edge per Figma)
 *   wrapping the title + subtitle and a prose body.
 * - `thinking`: a centred vertical `ThinkingAgent` (32px logo over a typed,
 *   shimmering status line) walking `thinkingTasks` while the description generates.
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
      thinkingTasks = DEFAULT_THINKING_TASKS,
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
          <div className={styles.center}>
            {/* ThinkingAgent owns the status region and its polite live
                announcement (once per step, not per typed character).
                key: a new status string remounts it so it retypes. */}
            {thinkingStatusText != null ? (
              <ThinkingAgent
                key={thinkingStatusText}
                orientation="vertical"
                label={thinkingStatusText}
                typewriter
                aria-label={thinkingLabel}
              />
            ) : (
              <ThinkingAgent
                orientation="vertical"
                tasks={thinkingTasks}
                loopTasks={false}
                taskHoldMs={THINKING_TASK_HOLD_MS}
                taskGapMs={THINKING_TASK_GAP_MS}
                aria-label={thinkingLabel}
              />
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
