import { forwardRef, type HTMLAttributes } from "react";
import { Button } from "../Button";
import { Icon } from "../Icon";
import { UserTag } from "../UserTag";
import styles from "./UserMenuCard.module.css";

export interface UserMenuCardOrg {
  /** Stable identifier handed back through `onOrgSelect`. */
  value: string;
  /** Row label, e.g. the org name. */
  label: string;
}

export interface UserMenuCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Section label above the user tag. Empty string hides it. */
  userLabel?: string;
  /** Section label above the org rows. Empty string hides it. */
  orgsLabel?: string;
  /** Signed-in user's full name — feeds the composed `UserTag`. */
  name: string;
  /** Signed-in user's email — second line of the `UserTag`. */
  email?: string;
  /** Explicit avatar initials override (see `UserTag`/`Initials`). */
  initials?: string;
  /**
   * Org rows rendered as single-select menu items between the user tag and
   * the bottom row. Omit (or pass one) for accounts without a switcher —
   * a single org still renders, checked, as the Figma shows.
   */
  orgs?: UserMenuCardOrg[];
  /** `value` of the selected org row (forest bg + check). */
  selectedOrg?: string;
  /** Called with the clicked row's `value`. Not called for the selected row. */
  onOrgSelect?: (value: string) => void;
  /** Version label in the bottom-left ("v2.1.10"). Omit to hide. */
  version?: string;
  /** Sign-out click handler. */
  onSignOut?: () => void;
  /** Sign-out button label. */
  signOutLabel?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * UserMenuCard — the account popover card: a "User" section (label + the
 * signed-in user as a full-width `UserTag`), an "Available organisations"
 * section (label + org rows as single-select menu items), and a bottom row
 * with a version label and a small secondary "Sign out" `Button` (log-out
 * glyph). Mirrors the Figma "User drop out" symbol (719:3109, re-pulled
 * 2026-07-23, second pass — the workspace title became per-section
 * `label/xs` labels): 300px `bg/default` card, 0.5px `border/default`,
 * `space/7` (24px) padding and the same 24px between sections; section
 * labels `label/xs` (10/10 Medium) `space/2` (4px) above their content;
 * org rows are the "Dropdown menu item" symbol (722:3402/722:3405) —
 * `body/xs` on `menu-item/bg`, 8px padding, 4px radius, 4px apart; the
 * selected row gets `menu-item/bg-selected` + `text-selected` and a 12px
 * check; bottom row = `body/xs` version + secondary **sm** `Button`
 * `startIcon="log-out"`.
 *
 * The card only draws itself — anchoring it to an avatar trigger and
 * open/close behaviour are the consumer's job.
 */
export const UserMenuCard = forwardRef<HTMLDivElement, UserMenuCardProps>(
  function UserMenuCard(
    {
      userLabel = "User",
      orgsLabel = "Available organisations",
      name,
      email,
      initials,
      orgs,
      selectedOrg,
      onOrgSelect,
      version,
      onSignOut,
      signOutLabel = "Sign out",
      className,
      ...rest
    },
    ref,
  ) {
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div className={styles.section}>
          {userLabel && <p className={styles.sectionLabel}>{userLabel}</p>}
          <UserTag className={styles.userTag} name={name} email={email} initials={initials} />
        </div>
        {orgs && orgs.length > 0 && (
          <div className={styles.section}>
            {orgsLabel && <p className={styles.sectionLabel}>{orgsLabel}</p>}
            <div className={styles.orgList} role="radiogroup" aria-label={orgsLabel || "Organization"}>
              {orgs.map((o) => {
                const selected = o.value === selectedOrg;
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={clsx(styles.orgItem, selected && styles.orgSelected)}
                    onClick={() => {
                      if (!selected) onOrgSelect?.(o.value);
                    }}
                  >
                    <span className={styles.orgLabel}>{o.label}</span>
                    {selected && (
                      <Icon name="check" size={12} className={styles.check} aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div className={styles.bottom}>
          {version && <p className={styles.version}>{version}</p>}
          <Button
            variant="secondary"
            size="sm"
            startIcon="log-out"
            onClick={onSignOut}
            className={styles.signOut}
          >
            {signOutLabel}
          </Button>
        </div>
      </div>
    );
  },
);
