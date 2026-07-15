import { forwardRef, type CSSProperties, type ReactNode } from "react";
import { LogoLoop, type LogoLoopProps } from "../LogoLoop/LogoLoop";
import styles from "./PageLoader.module.css";

export interface PageLoaderProps {
  /**
   * Accessible loading announcement (visually hidden, read by screen
   * readers via the `role="status"` region). Defaults to `"Loading"`.
   */
  label?: string;
  /**
   * Logo size — forwarded to `LogoLoop`. Defaults to `"lg"` (40 px),
   * the standard size for standalone logo loops.
   */
  size?: LogoLoopProps["size"];
  /** Playback speed multiplier — forwarded to `LogoLoop`. */
  speed?: number;
  /**
   * `true` renders a `position: fixed` overlay covering the viewport
   * (e.g. a route-transition loader over existing content). Default
   * `false` renders in-flow, filling the viewport height — the
   * standalone "loading page" between views.
   */
  overlay?: boolean;
  /** Extra content under the logo (e.g. a short status line). */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Full-page loading view: the animated SocialTalent logo centred on
 * `bg/default`. Promoted from the identical `LoadingPage` hand-rolled in
 * both prototypes (login-flow + Playbooks app).
 */
export const PageLoader = forwardRef<HTMLDivElement, PageLoaderProps>(function PageLoader(
  { label = "Loading", size = "lg", speed, overlay = false, children, className, style },
  ref,
) {
  return (
    <div
      ref={ref}
      role="status"
      className={[styles.root, overlay ? styles.overlay : "", className ?? ""].join(" ").trim()}
      style={style}
    >
      <LogoLoop size={size} speed={speed} />
      <span className={styles.srOnly}>{label}</span>
      {children}
    </div>
  );
});
