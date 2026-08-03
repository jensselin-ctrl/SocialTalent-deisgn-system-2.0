import { forwardRef, type HTMLAttributes } from "react";
import { Initials } from "../Initials";
import styles from "./UserTag.module.css";

/** Surface treatment of the tag (Figma "User tag" set `719:2386`). */
export type UserTagVariant = "default" | "plain";

export interface UserTagProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Full name shown on the first line; also feeds the Initials avatar. */
  name: string;
  /** Email (or any secondary line) shown under the name. Omit for a name-only tag. */
  email?: string;
  /**
   * Explicit avatar initials (e.g. "SD"). When omitted, they're derived from
   * `name` by the composed `Initials` component.
   */
  initials?: string;
  /**
   * `default` — the `bg/subtle` rounded surface; `plain` — no fill, for tags
   * that already sit on their own surface (Figma "No back ground" `774:3042`).
   * Figma keeps the 8px padding, 12px gap and 8px radius on both, so the two
   * are swappable without reflow — `plain` stays inset from its container
   * rather than sitting flush. Defaults to `"default"`.
   */
  variant?: UserTagVariant;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * UserTag — an identity chip: `Initials` avatar + name + email, optionally on a
 * subtle rounded surface. Mirrors the Figma "User tag" set (`719:2386`):
 * `space/3` padding, `space/4` gap, 8px radius, name in `label/default`
 * (14/18 Medium), email in `body/xs` (12/16 Regular), both `text/primary`.
 * `variant="default"` (`719:2385`) adds the `bg/subtle` fill (#F3F3F2 light,
 * neutral/75 #545452 dark since the 2026-07-29 token sweep — not brand-black as
 * this component's notes said before); `variant="plain"` (`774:3042`) drops the
 * fill and nothing else.
 *
 * The avatar is decorative (`aria-hidden`) since the name renders as text.
 * Hugs its content; constrain the width on the consumer to force wrapping.
 */
export const UserTag = forwardRef<HTMLDivElement, UserTagProps>(function UserTag(
  { name, email, initials, variant = "default", className, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={clsx(styles.root, styles[variant], className)} {...rest}>
      <Initials className={styles.avatar} name={name} initials={initials} aria-hidden="true" />
      <div className={styles.text}>
        <p className={styles.name}>{name}</p>
        {email && <p className={styles.email}>{email}</p>}
      </div>
    </div>
  );
});
