import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { SelectItem } from "../SelectItem";
import styles from "./SkillsTable.module.css";

/** One autonomy level — a fixed 128px column (Figma "Skills header" `762:2232`). */
export interface SkillsTableLevel {
  /** Stable id, reported through `onChange`. */
  id: string;
  /** Column heading, also the second half of each radio's accessible name. */
  label: string;
}

/** One task row (Figma "Skills Block" `762:2231`). */
export interface SkillsTableRow {
  /** Stable key for the row, reported through `onChange`. */
  id: string;
  /** Task name — `heading/h5`. */
  name: ReactNode;
  /**
   * Badge on the name line — rendered 20px after the name, vertically centred
   * (the same slot grammar as `AccessTable`; typically a `Pill`).
   */
  badge?: ReactNode;
  /** Supporting copy under the name — `body/xs`. Optional. */
  description?: ReactNode;
  /** The selected level's id, if any. */
  value?: string;
  /**
   * Plain-text task name for the radios' accessible labels when `name` is not
   * a plain string. Each radio announces as "{task}: {level}".
   */
  ariaName?: string;
}

export interface SkillsTableProps extends Omit<HTMLAttributes<HTMLTableElement>, "children" | "onChange"> {
  /** The autonomy levels, in column order. Figma authors four; any count works. */
  levels: SkillsTableLevel[];
  /** The task rows, in display order. */
  rows: SkillsTableRow[];
  /** A level was picked. Omit — or set `readOnly` — for a static matrix. */
  onChange?: (rowId: string, levelId: string) => void;
  /** Render non-interactive dots (e.g. a viewer without edit rights). */
  readOnly?: boolean;
  /**
   * Tooltip on every read-only dot — tell the viewer WHY it isn't clickable
   * (e.g. "Org admins set autonomy levels."). Rendered as `title` alongside
   * the `aria-disabled` the dots already carry.
   */
  readOnlyTitle?: string;
  /**
   * The first column's heading: the STAGE this group of skills belongs to
   * (the re-pulled `762:2232` authors "Plan" — one SkillsTable per stage,
   * each header naming its stage).
   */
  stage: ReactNode;
  /**
   * Accessible name for the table, rendered as a visually-hidden `<caption>`.
   * Defaults to "Task autonomy". Pass `null` to omit it and supply your own
   * `aria-label` / `aria-labelledby` instead.
   */
  caption?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Task-autonomy matrix (Figma "Access components" `757:801`, the Skills
 * header/Block pair): the `AccessTable` grammar — `bg/subtle` header with
 * 12px top corners over hairline-bordered rows, h5 name + badge + `body/xs`
 * description — with a right-hand block of fixed 128px level columns, one
 * 16px `SelectItem` radio per cell, centred under its column label.
 *
 * Selection is one-per-row: each radio is a `role="radio"` button announcing
 * "{task}: {level}" with `aria-checked`, the same accessible shape the app's
 * hand-rolled matrix used. Like `AccessTable`, this renders a real `<table>`
 * — the levels are tabular data and screen readers announce the column a dot
 * belongs to.
 *
 * Fills its container: only the right block is fixed (128px per level + the
 * 48px right inset); the task column absorbs the rest.
 */
export const SkillsTable = forwardRef<HTMLTableElement, SkillsTableProps>(function SkillsTable(
  { levels, rows, onChange, readOnly = false, readOnlyTitle, stage, caption = "Task autonomy", className, ...rest },
  ref,
) {
  const interactive = !readOnly && onChange !== undefined;

  const radioLabel = (row: SkillsTableRow, level: SkillsTableLevel) =>
    `${row.ariaName ?? (typeof row.name === "string" ? row.name : "Task")}: ${level.label}`;

  return (
    <table ref={ref} className={clsx(styles.root, className)} {...rest}>
      {caption !== null && <caption className={styles.srOnly}>{caption}</caption>}
      {/* Total column widths — cells are border-box, so the last column's 48px
          right inset sits inside its 176px. */}
      <colgroup>
        <col />
        {levels.map((level, i) => (
          <col key={level.id} style={{ width: i === levels.length - 1 ? 176 : 128 }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className={styles.headerCell}>
            {stage}
          </th>
          {levels.map((level) => (
            <th scope="col" key={level.id} className={clsx(styles.headerCell, styles.levelCell)}>
              {level.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td className={styles.bodyCell}>
              <div className={styles.taskText}>
                <div className={styles.nameRow}>
                  <p className={styles.name}>{row.name}</p>
                  {row.badge}
                </div>
                {row.description && <p className={styles.description}>{row.description}</p>}
              </div>
            </td>
            {levels.map((level) => (
              <td key={level.id} className={clsx(styles.bodyCell, styles.levelCell)}>
                {interactive ? (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={row.value === level.id}
                    aria-label={radioLabel(row, level)}
                    className={styles.selectButton}
                    onClick={() => onChange?.(row.id, level.id)}
                  >
                    <SelectItem type="radio" selected={row.value === level.id} />
                  </button>
                ) : (
                  <SelectItem
                    type="radio"
                    selected={row.value === level.id}
                    role="radio"
                    aria-checked={row.value === level.id}
                    aria-disabled
                    aria-label={radioLabel(row, level)}
                    title={readOnlyTitle}
                  />
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
});
