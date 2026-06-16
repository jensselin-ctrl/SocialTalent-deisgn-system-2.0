import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { ThinkingAgent } from "../ThinkingAgent";
import styles from "./GeneratedSection.module.css";

export type GeneratedSectionState = "generating" | "content";

export interface GeneratedSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** `generating` shows a `ThinkingAgent` (logo + shimmering label); `content`
   *  (default) shows the resolved title + body. */
  state?: GeneratedSectionState;
  /** Section heading (Figma `accent/default` — DemiBold 16/20). */
  title?: ReactNode;
  /** Section body (Figma `body/default` — Regular 16/24). */
  children?: ReactNode;
  /** Label shown while `state="generating"` (e.g. "Generating rules for about the role…"). */
  generatingLabel?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A streamed content section — Figma "Component 1" (550:1676). While the agent
 * works it renders a `ThinkingAgent` (`state="generating"`); once resolved it
 * swaps to a DemiBold title + body paragraph (`state="content"`). Full-width;
 * the Figma example sits in a 642px column.
 */
export const GeneratedSection = forwardRef<HTMLDivElement, GeneratedSectionProps>(
  function GeneratedSection(
    { state = "content", title, children, generatingLabel = "Generating…", className, ...rest },
    ref,
  ) {
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        {state === "generating" ? (
          // Type the label out once (like ThinkingAgent's TypewriterOnce), then hold.
          <ThinkingAgent label={generatingLabel} typewriter />
        ) : (
          <>
            {title != null && <p className={styles.title}>{title}</p>}
            {children != null && <div className={styles.body}>{children}</div>}
          </>
        )}
      </div>
    );
  },
);
