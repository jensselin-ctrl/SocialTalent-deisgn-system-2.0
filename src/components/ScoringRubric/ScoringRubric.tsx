import { Fragment, forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { RubricBlock } from "../RubricBlock";
import styles from "./ScoringRubric.module.css";

export interface ScoringRubricItem {
  score: number | string;
  label: string;
  description?: ReactNode;
  /** Column width — Figma uses 88px for most columns and 100px for the last
   *  two of a full row (their descriptions run longer). Defaults to 88. */
  width?: number;
}

export interface ScoringRubricProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** The score blocks, lowest first. */
  items: ScoringRubricItem[];
  /** Heading above the grid (heading/h6). Pass `null` to omit. */
  title?: ReactNode;
  /** Blocks per row before wrapping. Defaults to 6 (the Figma "6-10" variant
   *  wraps 11 blocks as 6 + 5). */
  perRow?: number;
  /** How overflow rows align under the first row. `"end"` (default, the Figma
   *  "6-10" variant) right-aligns them under the trailing columns via leading
   *  spacers; `"start"` begins them at the first column; a number renders that
   *  many leading blank columns (clamped so the row never exceeds `perRow`). */
  overflowAlign?: "end" | "start" | number;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const DEFAULT_WIDTH = 88;

/**
 * Scoring rubric legend (Figma "Scoring Rubric" `637:5400` — variants "2-5"
 * `637:5399` and "6-10" `637:5398`): a heading/h6 title over rows of
 * `RubricBlock`s separated by vertical hairline dividers (0.5px,
 * currentColor — `#1D1D1B` in light, flipping with `text/primary` in dark),
 * 12px gaps, 20px between title and rows and between rows.
 *
 * Rows hold `perRow` blocks; overflow rows are right-aligned under the first
 * row's trailing columns (per the Figma "6-10" variant, where scores 6–10 sit
 * under columns 2–6 behind a leading spacer + divider), with spacer widths
 * taken from the matching first-row column so columns stay aligned.
 *
 * This is the read-only display counterpart of the `AgentBlock` "Scoring
 * rubric" editor body.
 */
export const ScoringRubric = forwardRef<HTMLDivElement, ScoringRubricProps>(
  function ScoringRubric(
    { items, title = "Scoring Rubric", perRow = 6, overflowAlign = "end", className, ...rest },
    ref,
  ) {
    const rows: ScoringRubricItem[][] = [];
    for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
    const firstRowWidths = rows[0]?.map((it) => it.width ?? DEFAULT_WIDTH) ?? [];

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        {title != null && <p className={styles.title}>{title}</p>}
        {rows.map((row, r) => {
          const maxBlanks = perRow - row.length;
          const blanks =
            r === 0
              ? 0
              : typeof overflowAlign === "number"
                ? Math.max(0, Math.min(overflowAlign, maxBlanks))
                : overflowAlign === "end"
                  ? maxBlanks
                  : 0;
          return (
            <div key={r} className={styles.row}>
              {Array.from({ length: blanks }, (_, b) => (
                <Fragment key={`blank-${b}`}>
                  <span
                    className={styles.spacer}
                    style={{ width: firstRowWidths[b] ?? DEFAULT_WIDTH }}
                    aria-hidden
                  />
                  <span className={styles.divider} aria-hidden />
                </Fragment>
              ))}
              {row.map((item, i) => (
                <Fragment key={`${item.score}-${i}`}>
                  {i > 0 && <span className={styles.divider} aria-hidden />}
                  <RubricBlock
                    score={item.score}
                    label={item.label}
                    description={item.description}
                    style={{ width: item.width ?? DEFAULT_WIDTH }}
                  />
                </Fragment>
              ))}
            </div>
          );
        })}
      </div>
    );
  },
);
