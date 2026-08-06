import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { ConnectionStatus } from "../ConnectionStatus";
import styles from "./InvitesTable.module.css";

/** Invite state — drives the `ConnectionStatus` dot and the default copy. */
export type InviteStatus = "accepted" | "pending";

/** One invite row (Figma "Property 1=Invite block" `787:2779`). */
export interface InvitesTableRow {
  /** Stable key for the row. */
  id: string;
  /** Invited email address — `label/sm` (12/16 Medium), same as Organisations. */
  email: ReactNode;
  /**
   * Organisations the invite grants access to — `label/sm`, wraps inside the
   * fixed 284px column. Figma authors a single string ("SocialTalent demo").
   */
  organisations?: ReactNode;
  /**
   * Invite state. `accepted` renders the emerald `ConnectionStatus` dot,
   * `pending` the neutral one — Figma only authors the accepted state
   * (`787:2784` is a "Property 1=Yes" instance); pending maps to the set's
   * "No" variant, the same call `UsersTable` makes for inactive users.
   */
  status: InviteStatus;
  /** Overrides the status copy. Defaults to "Accepted" / "Pending". */
  statusLabel?: ReactNode;
  /** Created stamp — `body/xs`. Pre-format it; the table does no date work. */
  created?: ReactNode;
}

export interface InvitesTableProps extends Omit<HTMLAttributes<HTMLTableElement>, "children"> {
  /** The invite rows, in display order. */
  rows: InvitesTableRow[];
  /** Column headings. Default to "Email" / "Organisations" / "Status" / "Created". */
  headers?: {
    email?: ReactNode;
    organisations?: ReactNode;
    status?: ReactNode;
    created?: ReactNode;
  };
  /**
   * Accessible name for the table, rendered as a visually-hidden `<caption>`.
   * Defaults to "Invites". Pass `null` to omit it and supply your own
   * `aria-label` / `aria-labelledby` instead.
   */
  caption?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Invites table (Figma "Access components" `787:2773` header + `787:2779`
 * block — the fourth table in the `757:801` set, after `AccessTable`,
 * `SkillsTable` and `UsersTable`): a `bg/subtle` header row with 12px top
 * corners over hairline-bordered rows, each showing the invited email, the
 * organisations it covers, a `ConnectionStatus` for the invite state and the
 * created stamp.
 *
 * Renders a real `<table>` (`thead` + `th scope="col"` + `tbody`, visually
 * hidden `<caption>`) for the same reason as the sibling tables: Figma authors
 * header and row as two variants of one symbol, but this is tabular data and
 * stacked divs can't tell a screen reader which column a value belongs to.
 *
 * Fills its container. Figma authors the row at a fixed 1090px, but only the
 * right block (Status + Created, 300px) is genuinely fixed; the Email column
 * absorbs the remainder, which is what Figma's `justify-between` does — same
 * call as the other three tables.
 */
export const InvitesTable = forwardRef<HTMLTableElement, InvitesTableProps>(function InvitesTable(
  { rows, headers, caption = "Invites", className, ...rest },
  ref,
) {
  const {
    email = "Email",
    organisations = "Organisations",
    status = "Status",
    created = "Created",
  } = headers ?? {};

  return (
    <table ref={ref} className={clsx(styles.root, className)} {...rest}>
      {caption !== null && <caption className={styles.srOnly}>{caption}</caption>}
      {/* Cells are border-box, so these are TOTAL widths. Only column 1 is
          fluid — fixing the rest anchors Status to x=746 and Created to x=886
          at the authored 1090px (Figma 787:2773/787:2779; Organisations went
          284 → 300 → 340 and the Status→Created gap 24 → 40 across the
          2026-08-06 spacing re-pulls). 244 = the 320px right group less
          Status 100, plus the row's 24 right inset — the 40px gap after
          Status lives inside it as padding. */}
      <colgroup>
        <col />
        <col style={{ width: 340 }} />
        <col style={{ width: 100 }} />
        <col style={{ width: 244 }} />
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className={styles.headerCell}>
            {email}
          </th>
          <th scope="col" className={styles.headerCell}>
            {organisations}
          </th>
          <th scope="col" className={styles.headerCell}>
            {status}
          </th>
          <th scope="col" className={styles.headerCell}>
            {created}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td className={clsx(styles.bodyCell, styles.email)}>{row.email}</td>
            <td className={clsx(styles.bodyCell, styles.organisations)}>{row.organisations}</td>
            <td className={styles.bodyCell}>
              <ConnectionStatus
                className={styles.statusIndicator}
                connected={row.status === "accepted"}
                label={row.statusLabel ?? (row.status === "accepted" ? "Accepted" : "Pending")}
              />
            </td>
            <td className={clsx(styles.bodyCell, styles.created)}>{row.created}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
});
