import { forwardRef, type HTMLAttributes } from "react";
import styles from "./TalkingIndicator.module.css";

export interface TalkingIndicatorProps extends HTMLAttributes<HTMLDivElement> {
  /** When `true`, the 4 bars animate through the talking waveform cycle.
   *  When `false` (default) the bars stay as 4 static dots. */
  talking?: boolean;
  /** Animation cycle duration in seconds. Defaults to `1s`. */
  durationSec?: number;
  /** Accessible label — required when `talking` is true so screen readers announce activity.
   *  Set `role="status"` automatically when talking; renders `aria-hidden` otherwise. */
  "aria-label"?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Voice / talking activity indicator. Matches the Figma "Talking small no button"
 * frame (node 330:1293).
 */
export const TalkingIndicator = forwardRef<HTMLDivElement, TalkingIndicatorProps>(
  function TalkingIndicator({ talking = false, durationSec, className, style, ...rest }, ref) {
    const label = rest["aria-label"];
    return (
      <div
        ref={ref}
        className={clsx(styles.root, talking && styles.talking, className)}
        style={
          durationSec
            ? ({ ...style, "--talk-duration": `${durationSec}s` } as React.CSSProperties)
            : style
        }
        role={talking ? "status" : "presentation"}
        aria-label={talking ? (label ?? "Listening") : undefined}
        aria-hidden={!talking && !label ? true : undefined}
        {...rest}
      >
        <div className={styles.bars}>
          <span className={`${styles.bar} ${styles.bar1}`} />
          <span className={`${styles.bar} ${styles.bar2}`} />
          <span className={`${styles.bar} ${styles.bar3}`} />
          <span className={`${styles.bar} ${styles.bar4}`} />
        </div>
      </div>
    );
  },
);
