import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { ScrollArea } from "../ScrollArea";
import { LogoLoop } from "../LogoLoop";
import styles from "./JobDescriptionWindow.module.css";

export type JobDescriptionWindowState = "ready" | "thinking" | "empty";

export interface JobDescriptionWindowProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Which state to render. `ready` (default) shows the scrollable description;
   *  `thinking` shows a centred animated logo; `empty` shows a centred message. */
  state?: JobDescriptionWindowState;
  /** Role title (Figma `heading/h2` — DemiBold 30/36). Rendered as `<h2>`. */
  title?: ReactNode;
  /** Sub-line under the title (Figma `body/xs` — e.g. "London HQ · Full time"). */
  subtitle?: ReactNode;
  /** The job-description body. Style with prose markup — `<h3>` section
   *  headings (18/26), `<h4>` sub-headings (16/22), `<p>` body (16/24),
   *  `<ul>/<li>` bullet lists — the `.prose` styles map these to the Figma ramp. */
  children?: ReactNode;
  /** Message for the `empty` state. Default "Please select role to see preview". */
  emptyLabel?: ReactNode;
  /** Accessible label announced for the `thinking` state. */
  thinkingLabel?: string;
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
      title,
      subtitle,
      children,
      emptyLabel = "Please select role to see preview",
      thinkingLabel = "Generating preview",
      className,
      ...rest
    },
    ref,
  ) {
    return (
      <section ref={ref} className={clsx(styles.root, className)} {...rest}>
        {state === "ready" && (
          <ScrollArea size="default" className={styles.scroll}>
            <article className={styles.content}>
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
            <LogoLoop size={60} />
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
