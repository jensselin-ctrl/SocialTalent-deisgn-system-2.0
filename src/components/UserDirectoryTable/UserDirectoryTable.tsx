import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { ConnectionStatus } from "../ConnectionStatus";
import { UserTag } from "../UserTag";
import styles from "./UserDirectoryTable.module.css";

/** One user row (Figma "Type=Block, Variant=User" `824:101`). */
export interface UserDirectoryTableRow {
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
   * Regular `body/xs` the date column uses). Figma authors a single
   * comma-joined string; pass your own node if you need per-org markup.
   */
  organisations?: ReactNode;
  /**
   * The Role cell — a slot, typically a `Pill`. The two authored roles map to
   * Pill variants per Jens (2026-08-13, using the renamed Figma labels):
   * **Steward = green = `variant="brand"`** (the authored row's instance
   * `824:267`) and **Member = black = `variant="strong"`**. A slot rather
   * than a string + baked Pill so a consumer can pick the variant per role,
   * or render something else entirely — same grammar as `AccessTable`'s
   * `badge`/`action` slots.
   */
  role?: ReactNode;
  /** Drives the `ConnectionStatus` dot. `true` (default) renders the emerald dot. */
  active?: boolean;
  /**
   * Overrides the status copy. Defaults to "Active" / "Inactive" — account
   * language, not `ConnectionStatus`'s own connector language (the same
   * mapping `UsersTable` uses).
   */
  statusLabel?: ReactNode;
  /** Joined stamp — `body/xs`. Pre-format it; the table does no date work. */
  joined?: ReactNode;
}

export interface UserDirectoryTableProps extends Omit<HTMLAttributes<HTMLTableElement>, "children"> {
  /** The user rows, in display order. */
  rows: UserDirectoryTableRow[];
  /**
   * Column headings. Default to "User" / "Organisations" / "Role" / "Status" /
   * "Joined". The Figma header's "Users showing 1-10 of 32" is data, not the
   * column's name — pass it via `user` when showing a paginated range.
   */
  headers?: {
    user?: ReactNode;
    organisations?: ReactNode;
    role?: ReactNode;
    status?: ReactNode;
    joined?: ReactNode;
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
 * User directory table (Figma "Access components" `824:95` header + `824:101`
 * block — the "User" pair, the fifth table in the `757:801` set). The
 * member-facing counterpart of `UsersTable` (the "User admin" pair): same
 * `UserTag` + Organisations left half, but the right half is Role (a `Pill`
 * slot) / Status / Joined, and there is no trailing CTA. Named for its role —
 * the Figma variant is just "User", which would collide with `UsersTable`.
 *
 * Renders a real `<table>` (`thead` + `th scope="col"` + `tbody`, visually
 * hidden `<caption>`) for the same reason as its siblings: this is tabular
 * data, and stacked divs can't tell a screen reader which column a value
 * belongs to.
 *
 * Fills its container. Figma authors the row at a fixed 1090px, but only the
 * right block is genuinely fixed (420px group = Role 100 + 24 + Status 100 +
 * 24 + Joined 120, left-packed with 52px of authored slack, + the 24px right
 * inset); the User column absorbs the remainder — the same call as the other
 * four tables.
 */
export const UserDirectoryTable = forwardRef<HTMLTableElement, UserDirectoryTableProps>(
  function UserDirectoryTable({ rows, headers, caption = "Users", className, ...rest }, ref) {
    const {
      user = "User",
      organisations = "Organisations",
      role = "Role",
      status = "Status",
      joined = "Joined",
    } = headers ?? {};

    return (
      <table ref={ref} className={clsx(styles.root, className)} {...rest}>
        {caption !== null && <caption className={styles.srOnly}>{caption}</caption>}
        {/* Cells are border-box, so these are TOTAL widths and the gap-derived
            paddings sit inside them. Only column 1 is fluid — the fixed right
            block anchors Role/Status/Joined to Figma's x positions (646 / 770 /
            894) at the authored 1090px. 220 = the 420px right group less Role
            100, two 24 gaps and Status 100 (leaving Joined's 120 + the 52px
            authored slack), plus the row's 24 right inset. */}
        <colgroup>
          <col />
          <col style={{ width: 284 }} />
          <col style={{ width: 100 }} />
          <col style={{ width: 124 }} />
          <col style={{ width: 220 }} />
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
              {role}
            </th>
            <th scope="col" className={styles.headerCell}>
              {status}
            </th>
            <th scope="col" className={styles.headerCell}>
              {joined}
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
              <td className={styles.bodyCell}>{row.role}</td>
              <td className={styles.bodyCell}>
                <ConnectionStatus
                  connected={row.active ?? true}
                  label={row.statusLabel ?? ((row.active ?? true) ? "Active" : "Inactive")}
                />
              </td>
              <td className={clsx(styles.bodyCell, styles.joined)}>{row.joined}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  },
);
