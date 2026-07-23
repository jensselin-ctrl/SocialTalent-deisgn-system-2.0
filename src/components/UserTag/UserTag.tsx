import { forwardRef, type HTMLAttributes } from "react";
import { Initials } from "../Initials";
import styles from "./UserTag.module.css";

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
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * UserTag — an identity chip: `Initials` avatar + name + email on a subtle
 * rounded surface. Mirrors the Figma "User tag" symbol (719:2385, single
 * Default variant): `bg/subtle` fill, `space/3` padding, `space/4` gap,
 * 8px radius, name in `label/default` (14/18 Medium), email in `body/xs`
 * (12/16 Regular), both `text/primary` (white on the brand-black `bg/subtle`
 * surface in dark mode).
 *
 * The avatar is decorative (`aria-hidden`) since the name renders as text.
 * Hugs its content; constrain the width on the consumer to force wrapping.
 */
export const UserTag = forwardRef<HTMLDivElement, UserTagProps>(function UserTag(
  { name, email, initials, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={clsx(styles.root, className)} {...rest}>
      <Initials className={styles.avatar} name={name} initials={initials} aria-hidden="true" />
      <div className={styles.text}>
        <p className={styles.name}>{name}</p>
        {email && <p className={styles.email}>{email}</p>}
      </div>
    </div>
  );
});
