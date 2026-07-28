import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import styles from "./ConnectionStatus.module.css";

export interface ConnectionStatusProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /**
   * Whether the integration is connected. `true` (default) is the Figma
   * "Property 1=Yes" variant — emerald dot + "Connected"; `false` is
   * "Property 1=No" — neutral dot + "Not connected".
   */
  connected?: boolean;
  /**
   * Overrides the default copy for the current state ("Connected" /
   * "Not connected") — e.g. "Connected as jens@socialtalent.com".
   */
  label?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Connection-status indicator (Figma "Connected" `757:4`): an 8px status dot
 * followed by a `body/xs` label, 8px (`space/3`) apart. Used to show whether
 * an integration/connector is live — the status line for the connector cards.
 *
 * Purely presentational. The dot is decorative (`aria-hidden`); the label text
 * already conveys the state to assistive tech, so the root carries no ARIA
 * role. If a consumer flips the state at runtime and wants it announced, wrap
 * it in that surface's own live region rather than making every instance one.
 *
 * Hugs its content. Figma authors both variants in a fixed 100px box, but the
 * authored labels only reach 76px and 95px and the copy is consumer-supplied,
 * so a fixed width would clip a longer label while looking identical on the
 * authored ones (there's no fill or stroke) — same call as `MessageBox`'s 286px
 * and `RubricBlock`'s 88px example widths. Set a width on the consumer if you
 * need the exact canvas box.
 */
export const ConnectionStatus = forwardRef<HTMLSpanElement, ConnectionStatusProps>(
  function ConnectionStatus({ connected = true, label, className, ...rest }, ref) {
    return (
      <span ref={ref} className={clsx(styles.root, className)} {...rest}>
        <span
          className={clsx(styles.dot, connected ? styles.connected : styles.notConnected)}
          aria-hidden="true"
        />
        <span className={styles.label}>{label ?? (connected ? "Connected" : "Not connected")}</span>
      </span>
    );
  },
);
