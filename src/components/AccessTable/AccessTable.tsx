import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon";
import type { IconName } from "../../Icons/icons.generated";
import { ConnectionStatus } from "../ConnectionStatus";
import styles from "./AccessTable.module.css";

/** One tool row (Figma "Property 1=Block" `757:799`). */
export interface AccessTableRow {
  /** Stable key for the row. */
  id: string;
  /**
   * Leading glyph, capped at 32px on its longest side (`Icon contain`) so a
   * non-square logo keeps its aspect ratio instead of being letterboxed in a
   * square box. Brand icons keep their colours (`zoom`, `microsoft-teams`, …).
   * Provide this OR `iconSlot`.
   */
  icon?: IconName;
  /**
   * Custom leading glyph — for marks the DS icon set doesn't carry (a
   * consumer's own brand asset, bitmap logos included). Rendered verbatim in
   * the glyph position and treated as decorative; size the content to 32px on
   * its longest side to match `icon`'s cap. Wins over `icon` when both are set.
   */
  iconSlot?: ReactNode;
  /** Tool name — `heading/h5`. */
  name: ReactNode;
  /**
   * Badge on the name line — rendered 20px after the name, vertically centred
   * (Figma `757:799`'s Pill slot; typically a `Pill`, e.g. "Coming soon").
   */
  badge?: ReactNode;
  /** Supporting copy under the name — `body/xs`. Optional. */
  description?: ReactNode;
  /** Drives the `ConnectionStatus` dot + label in the Connection column. */
  connected?: boolean;
  /**
   * Overrides the `ConnectionStatus` copy for this row. Keep it short — Figma
   * sizes the Connection column at 100px and the status label doesn't wrap, so
   * a long value widens that column at the Tool column's expense.
   */
  connectionLabel?: ReactNode;
  /**
   * Per-row control in the trailing column, right-aligned to the row's 48px
   * inset. The 2026-08-10 re-pull of `757:801` replaced the old Permission
   * text column with this: the frame authors three shapes — a secondary sm
   * `Button` ("Connect", `757:799`), a stop sm `Button` ("Disconnect",
   * `811:3357`), and an ON `Toggle` (`811:3435`) — but the column is a slot,
   * so compose whichever applies.
   */
  action?: ReactNode;
}

export interface AccessTableProps extends Omit<HTMLAttributes<HTMLTableElement>, "children"> {
  /** The tool rows, in display order. */
  rows: AccessTableRow[];
  /**
   * Column headings. Defaults follow the re-authored `757:800` header:
   * "Available apps where your team can communicate with Cara" over the Tool
   * column and "Access" over the Connection column. The action column has no
   * authored label, so `actions` (default "Actions") renders visually hidden —
   * a column still needs a name for screen readers (the `UsersTable` call).
   */
  headers?: {
    tool?: ReactNode;
    connection?: ReactNode;
    actions?: ReactNode;
  };
  /**
   * Accessible name for the table, rendered as a visually-hidden `<caption>`.
   * Defaults to "Tool access". Pass `null` to omit it and supply your own
   * `aria-label` / `aria-labelledby` instead.
   */
  caption?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Tool-access table (Figma "Access components" `757:801`; connector variants
 * re-pulled 2026-08-10): a `bg/subtle` header row with 12px top corners over
 * hairline-bordered tool rows, each showing a 32px glyph, the tool name +
 * optional badge + description, its `ConnectionStatus`, and a right-aligned
 * per-row `action` (Connect / Disconnect / Toggle in the authored variants).
 * The old Permission text column was retired by that re-pull.
 *
 * Renders a real `<table>` with `<thead>`/`<th scope="col">`/`<tbody>` — the
 * Figma set authors Header and Block as two variants of one row symbol, but
 * this is tabular data, so one table with proper semantics beats two
 * independently-rendered row components (screen readers announce the column a
 * value belongs to, which stacked divs can't convey).
 *
 * Fills its container. Figma authors the row at a fixed 1090px, but only the
 * **right block is genuinely fixed** (348px = the 100px Connection column +
 * the 200px action column it shares a `justify-between` box with + the 48px
 * right inset); the Tool column absorbs whatever is left, which is exactly
 * what Figma's `justify-between` does. So the widths here are the authored
 * ones and the table is fluid — same call as `MessageBox`'s 286px example
 * width.
 */
export const AccessTable = forwardRef<HTMLTableElement, AccessTableProps>(function AccessTable(
  { rows, headers, caption = "Tool access", className, ...rest },
  ref,
) {
  const {
    tool = "Available apps where your team can communicate with Cara",
    connection = "Access",
    actions = "Actions",
  } = headers ?? {};

  return (
    <table ref={ref} className={clsx(styles.root, className)} {...rest}>
      {caption !== null && <caption className={styles.srOnly}>{caption}</caption>}
      {/* Total column widths — the cells are border-box, so the 96/48 paddings
          on the last column sit inside its 248px. */}
      <colgroup>
        <col />
        <col style={{ width: 100 }} />
        <col style={{ width: 248 }} />
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className={styles.headerCell}>
            {tool}
          </th>
          <th scope="col" className={styles.headerCell}>
            {connection}
          </th>
          <th scope="col" className={styles.headerCell}>
            <span className={styles.srOnly}>{actions}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td className={styles.bodyCell}>
              <div className={styles.tool}>
                {row.iconSlot ? (
                  <span className={styles.icon} aria-hidden>
                    {row.iconSlot}
                  </span>
                ) : (
                  row.icon && <Icon name={row.icon} size={32} contain className={styles.icon} decorative />
                )}
                <div className={styles.toolText}>
                  <div className={styles.nameRow}>
                    <p className={styles.name}>{row.name}</p>
                    {row.badge}
                  </div>
                  {row.description && <p className={styles.description}>{row.description}</p>}
                </div>
              </div>
            </td>
            <td className={styles.bodyCell}>
              <ConnectionStatus connected={row.connected} label={row.connectionLabel} />
            </td>
            <td className={styles.bodyCell}>
              {row.action && <div className={styles.action}>{row.action}</div>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
});
