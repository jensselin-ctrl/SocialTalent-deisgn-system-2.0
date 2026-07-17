import { forwardRef, type CSSProperties, type ReactNode } from "react";
import { LogoLoop, type LogoLoopProps } from "../LogoLoop/LogoLoop";
import { ThinkingAgent } from "../ThinkingAgent/ThinkingAgent";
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
  /**
   * Visible status line under the logo ("Loading your playbook…"), rendered
   * with the ThinkingAgent label treatment: body/xs text/primary, typed out
   * character by character with the gradient shimmer sweeping in time — one
   * spec for every logo-with-label idiom. Announced by the `role="status"`
   * region; `label` is only needed when `statusText` is absent.
   */
  statusText?: string;
  /** Extra free-form content under the logo (unstyled; the consumer owns its look). */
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
  { label = "Loading", size = "lg", speed, overlay = false, statusText, children, className, style },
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
      {statusText != null ? (
        <>
          {/* aria-hidden: the PageLoader's own status region announces the
              text once, below — the typed fragment would otherwise announce
              on every character. */}
          <ThinkingAgent logo={false} label={statusText} typewriter aria-hidden="true" />
          <span className={styles.srOnly}>{statusText}</span>
        </>
      ) : (
        <span className={styles.srOnly}>{label}</span>
      )}
      {children}
    </div>
  );
});
