import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import styles from "./RubricBlock.module.css";

export interface RubricBlockProps extends HTMLAttributes<HTMLDivElement> {
  /** The score value — rendered in a fixed 14px column so single- and
   *  double-digit scores keep the names aligned. */
  score: number | string;
  /** Short score name (e.g. "Absent", "Poor") — label/sm, no wrapping. */
  label: string;
  /** What the score means — body/xs, wraps within the component width. */
  description?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Rubric block (Figma "Rubric block" `637:5159`) — a rubric score descriptor: a score value + name
 * line (label/sm Medium 12/16, 2px gap, the value in a fixed 14px column)
 * over a wrapping description (body/xs Regular 12/16), 8px apart. Hugs its
 * content by default — the Figma instance is 88px wide; set a width on the
 * consumer side to control where the description wraps.
 */
export const RubricBlock = forwardRef<HTMLDivElement, RubricBlockProps>(
  function RubricBlock({ score, label, description, className, ...rest }, ref) {
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <p className={styles.scoreLine}>
          <span className={styles.value}>{score}</span>
          <span className={styles.name}>{label}</span>
        </p>
        {description != null && <p className={styles.description}>{description}</p>}
      </div>
    );
  },
);
