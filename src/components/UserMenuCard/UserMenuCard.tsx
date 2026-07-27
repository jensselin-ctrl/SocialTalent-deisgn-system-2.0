import { forwardRef, useId, type HTMLAttributes } from "react";
import { Button } from "../Button";
import { Icon } from "../Icon";
import { Toggle } from "../Toggle";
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
  /** Appearance-row label. */
  darkModeLabel?: string;
  /**
   * Dark-mode state for the appearance row. The row renders when this or
   * `onDarkModeChange` is set, so a consumer that does no theming gets no
   * dead switch — same "absent data hides the section" rule as `orgs`.
   */
  darkMode?: boolean;
  /** Called with the new state when the appearance switch flips. */
  onDarkModeChange?: (dark: boolean) => void;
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
 * section (label + org rows as single-select menu items), a "Dark mode"
 * appearance row, and a bottom row with a version label and a small
 * secondary "Sign out" `Button` (log-out glyph). Mirrors the Figma "User
 * drop out" symbol (719:3109): 300px `bg/default` card, 0.5px
 * `border/default`, `space/7` (24px) padding; section labels `label/sm`
 * (12/16 Medium) `space/3` (8px) above their content; org rows are the
 * "Dropdown menu item" symbol (722:3402/722:3405) — `body/xs` on
 * `menu-item/bg`, 8px padding, 4px radius, 4px apart; the selected row gets
 * `menu-item/bg-selected` + `text-selected` and a 12px check; bottom row =
 * `body/xs` version + secondary **sm** `Button` `startIcon="log-out"`.
 *
 * 2026-07-27, appearance row (748:2401): a `body/xs` label and a label-less
 * `Toggle` as a **right-aligned pair** — `space/5` (16px) between them and
 * `space/5` (16px) of right padding, so the switch sits inset from the
 * card's content edge rather than flush with the Sign out button. It is its
 * own top-level row *below* the orgs section, not part of the labelled
 * group. Figma's "Frame 410" wrapper (747:2310) holds the two labelled
 * sections at `space/7` (24px), while `.root`'s `space/9` (40px) spaces that
 * group, this row and the bottom row — card = 300×358.
 *
 * The card only draws itself — anchoring it to an avatar trigger and
 * open/close behaviour are the consumer's job. It draws the appearance
 * switch but implements no theming: `onDarkModeChange` is where the
 * consumer writes its own `data-theme`.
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
      darkModeLabel = "Dark mode",
      darkMode,
      onDarkModeChange,
      version,
      onSignOut,
      signOutLabel = "Sign out",
      className,
      ...rest
    },
    ref,
  ) {
    const darkModeId = useId();
    const showDarkMode = darkMode !== undefined || onDarkModeChange !== undefined;
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        {/* Figma "Frame 410" (747:2310) — the two labelled sections share a
            24px rhythm; .root's own 40px gap spaces this group, the appearance
            row and the bottom row. */}
        <div className={styles.sections}>
          <div className={styles.section}>
            {userLabel && <p className={styles.sectionLabel}>{userLabel}</p>}
            <UserTag className={styles.userTag} name={name} email={email} initials={initials} />
          </div>
          {orgs && orgs.length > 0 && (
            <div className={styles.section}>
              {orgsLabel && <p className={styles.sectionLabel}>{orgsLabel}</p>}
              <div
                className={styles.orgList}
                role="radiogroup"
                aria-label={orgsLabel || "Organization"}
              >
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
        </div>
        {showDarkMode && (
          <div className={styles.darkModeRow}>
            {/* A real <label htmlFor> rather than the Toggle's own `children`
                slot: Figma pairs the text and switch as a right-aligned group,
                and `children` would render the text on the wrong side of the
                track. The Toggle's wrapping <label> holds no text when
                `children` is omitted, so the name is announced once — same
                pattern as Stepper's label. */}
            <label className={styles.darkModeLabel} htmlFor={darkModeId}>
              {darkModeLabel}
            </label>
            <Toggle
              id={darkModeId}
              checked={darkMode}
              onChange={(next) => onDarkModeChange?.(next)}
            />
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
