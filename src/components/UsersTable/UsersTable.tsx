import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { Button } from "../Button";
import { ConnectionStatus } from "../ConnectionStatus";
import { UserTag } from "../UserTag";
import styles from "./UsersTable.module.css";

/** One user row (Figma "Property 1=Users block" `773:19`). */
export interface UsersTableRow {
  /** Stable key for the row. */
  id: string;
  /** Full name — first line of the composed `UserTag`, and feeds its avatar. */
  name: string;
  /** Email — second line of the `UserTag`. Omit for a name-only tag. */
  email?: string;
  /** Explicit avatar initials override (see `UserTag`/`Initials`). */
  initials?: string;
  /**
   * Organisations the user belongs to — `label/sm` (12/16 **Medium**, not the
   * Regular `body/xs` the other columns use). Figma authors a single
   * comma-joined string ("SocialTalent Internal, Holly's Test Org"); pass your
   * own node if you need per-org markup.
   */
  organisations?: ReactNode;
  /** Drives the `ConnectionStatus` dot. `true` (default) renders the emerald dot. */
  active?: boolean;
  /**
   * Overrides the status copy. Defaults to "Active" / "Inactive" — note this
   * differs from `ConnectionStatus`'s own "Connected" / "Not connected", which
   * is connector language rather than account language.
   */
  statusLabel?: ReactNode;
  /** Last sign-in stamp — `body/xs`. Pre-format it; the table does no date work. */
  lastSignIn?: ReactNode;
  /**
   * Label for the row's trailing CTA. Defaults to "User detail" (Figma
   * `774:3069`). Only rendered when `onAction` is set.
   */
  actionLabel?: ReactNode;
  /** Click handler for the trailing CTA. Setting it renders the default button. */
  onAction?: () => void;
  /**
   * Custom trailing cell — for a link, a menu, or anything that isn't the
   * standard CTA. Rendered verbatim and **wins over `actionLabel`/`onAction`**
   * when both are set (same rule as `AccessTable`'s `icon` vs `iconSlot`).
   */
  actionSlot?: ReactNode;
}

export interface UsersTableProps extends Omit<HTMLAttributes<HTMLTableElement>, "children"> {
  /** The user rows, in display order. */
  rows: UsersTableRow[];
  /**
   * Column headings. Default to "User" / "Organisations" / "Status" /
   * "Last sign in". `actions` names the unlabelled trailing column and is
   * visually hidden — Figma leaves it blank, but a column needs a name for
   * screen readers.
   */
  headers?: {
    user?: ReactNode;
    organisations?: ReactNode;
    status?: ReactNode;
    lastSignIn?: ReactNode;
    actions?: ReactNode;
  };
  /**
   * Accessible name for the table, rendered as a visually-hidden `<caption>`.
   * Defaults to "Users". Pass `null` to omit it and supply your own
   * `aria-label` / `aria-labelledby` instead.
   */
  caption?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Users table (Figma "Access components" `773:14` header + `773:19` block —
 * the third table in the set, after `AccessTable` and `SkillsTable`): a
 * `bg/subtle` header row with 12px top corners over hairline-bordered rows,
 * each showing the user as a `UserTag`, their organisations, an account
 * `ConnectionStatus`, the last sign-in stamp and a trailing CTA.
 *
 * Renders a real `<table>` (`thead` + `th scope="col"` + `tbody`, visually
 * hidden `<caption>`) for the same reason as `AccessTable`: Figma authors
 * header and row as two variants of one symbol, but this is tabular data and
 * stacked divs can't tell a screen reader which column a value belongs to.
 *
 * The user cell composes `UserTag` with `variant="plain"` — the variant exists
 * precisely for this table, and **its 8px padding is deliberately kept**, which
 * is what sets the avatar 32px from the row edge against the header label's
 * 24px. That 8px offset is Figma's, not a bug.
 *
 * Fills its container. Figma authors the row at a fixed 1090px, but only the
 * right block is genuinely fixed; the User column absorbs the remainder, which
 * is what Figma's `justify-between` does — same call as `AccessTable`.
 */
export const UsersTable = forwardRef<HTMLTableElement, UsersTableProps>(function UsersTable(
  { rows, headers, caption = "Users", className, ...rest },
  ref,
) {
  const {
    user = "User",
    organisations = "Organisations",
    status = "Status",
    lastSignIn = "Last sign in",
    actions = "Actions",
  } = headers ?? {};

  return (
    <table ref={ref} className={clsx(styles.root, className)} {...rest}>
      {caption !== null && <caption className={styles.srOnly}>{caption}</caption>}
      {/* Cells are border-box, so these are TOTAL widths and the gap-derived
          paddings sit inside them. Only column 1 is fluid — the right block is
          fixed, which is what anchors Status/Last sign in/CTA to Figma's x
          positions (706 / 830 / right edge − 24) at the authored 1090px.
          160 = the 360px right group less Status 100, the 24 gap and Last sign
          in 100, plus the row's 24 right inset. */}
      <colgroup>
        <col />
        <col style={{ width: 284 }} />
        <col style={{ width: 100 }} />
        <col style={{ width: 124 }} />
        <col style={{ width: 160 }} />
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className={styles.headerCell}>
            {user}
          </th>
          <th scope="col" className={styles.headerCell}>
            {organisations}
          </th>
          <th scope="col" className={styles.headerCell}>
            {status}
          </th>
          <th scope="col" className={styles.headerCell}>
            {lastSignIn}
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
              <UserTag
                variant="plain"
                className={styles.userTag}
                name={row.name}
                email={row.email}
                initials={row.initials}
              />
            </td>
            <td className={clsx(styles.bodyCell, styles.organisations)}>{row.organisations}</td>
            <td className={styles.bodyCell}>
              <ConnectionStatus
                connected={row.active ?? true}
                label={row.statusLabel ?? ((row.active ?? true) ? "Active" : "Inactive")}
              />
            </td>
            <td className={clsx(styles.bodyCell, styles.lastSignIn)}>{row.lastSignIn}</td>
            <td className={clsx(styles.bodyCell, styles.action)}>
              {row.actionSlot ??
                (row.onAction && (
                  <Button variant="secondary" size="sm" onClick={row.onAction}>
                    {row.actionLabel ?? "User detail"}
                  </Button>
                ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
});
