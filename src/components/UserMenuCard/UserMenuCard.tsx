import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { Button } from "../Button";
import { UserTag } from "../UserTag";
import styles from "./UserMenuCard.module.css";

export interface UserMenuCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Card heading, e.g. the workspace/plan name ("SocialTalent internal"). */
  title?: string;
  /** Secondary line under the title, e.g. the org name. Omit to hide. */
  subtitle?: string;
  /**
   * Replaces the title/subtitle heading block entirely — for consumers whose
   * heading is interactive (e.g. an org switcher). The card keeps its spacing;
   * the slot owns everything inside it. When set, `title`/`subtitle` are
   * ignored.
   */
  headingSlot?: ReactNode;
  /** Signed-in user's full name — feeds the composed `UserTag`. */
  name: string;
  /** Signed-in user's email — second line of the `UserTag`. */
  email?: string;
  /** Explicit avatar initials override (see `UserTag`/`Initials`). */
  initials?: string;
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
 * UserMenuCard — the account popover card: workspace title + org line, the
 * signed-in user as a full-width `UserTag`, and a bottom row with a version
 * label and a secondary "Sign out" `Button` (log-out glyph). Mirrors the
 * Figma "User drop out" symbol (719:3109, single Default variant): 300px
 * `bg/default` card, 0.5px `border/default`, `space/6` (20px) padding,
 * 8px radius, `space/9` (40px) to the bottom row, `space/7` (24px) between
 * the text block and the tag; title `heading/h6` (16/22 DemiBold), subtitle +
 * version `body/xs`, all `text/primary`.
 *
 * The card only draws itself — anchoring it to an avatar trigger and
 * open/close behaviour are the consumer's job.
 */
export const UserMenuCard = forwardRef<HTMLDivElement, UserMenuCardProps>(
  function UserMenuCard(
    {
      title,
      subtitle,
      headingSlot,
      name,
      email,
      initials,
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
        <div className={styles.top}>
          {headingSlot ?? (
            <div className={styles.heading}>
              <p className={styles.title}>{title}</p>
              {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
          )}
          <UserTag className={styles.userTag} name={name} email={email} initials={initials} />
        </div>
        <div className={styles.bottom}>
          {version && <p className={styles.version}>{version}</p>}
          <Button
            variant="secondary"
            size="md"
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
