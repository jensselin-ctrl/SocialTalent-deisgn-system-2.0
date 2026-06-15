import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import styles from "./Sidebar.module.css";

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /**
   * Brand mark rendered at the top of the rail. Defaults to the 24px ST icon
   * (`st-icon`). Pass any node to override, or `null` to omit.
   */
  logo?: ReactNode;
  /** Bottom region, pinned to the base of the rail (e.g. settings + user avatar). */
  footer?: ReactNode;
  /** Main nav items — typically `SidebarItem`s. */
  children?: ReactNode;
  /** Accessible name for the nav landmark. Defaults to "Primary". */
  "aria-label"?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Vertical 64px icon rail. Mirrors the Figma "Sidebar agent" (153:319): white
 * `bg/default`, 0.5px `sidebar/border` on the right, logo + nav group at the
 * top and a footer region pinned to the bottom (space-between). Compose the
 * rail with `SidebarItem`s as children and put settings / the user avatar in
 * `footer`.
 */
export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  {
    logo = <Icon name="st-icon" size={24} decorative />,
    footer,
    children,
    className,
    "aria-label": ariaLabel = "Primary",
    ...rest
  },
  ref,
) {
  return (
    <nav ref={ref} className={clsx(styles.root, className)} aria-label={ariaLabel} {...rest}>
      <div className={styles.top}>
        {logo != null && <div className={styles.logo}>{logo}</div>}
        <div className={styles.group}>{children}</div>
      </div>
      {footer != null && <div className={styles.footer}>{footer}</div>}
    </nav>
  );
});
