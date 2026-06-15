import { forwardRef, type HTMLAttributes } from "react";
import { Icon } from "../Icon/Icon";
import styles from "./UploadStatus.module.css";

export type UploadStatusState = "ready" | "loading";

export interface UploadStatusProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * `"loading"` shows a circular progress ring that fills as the file
   * uploads; `"ready"` shows the submit-document icon once it's done.
   * Mirrors the Figma variant property.
   */
  state?: UploadStatusState;
  /**
   * Upload progress 0–100, used to fill the ring while `state="loading"`.
   * Driven by the parent upload component. Ignored when `state="ready"`.
   */
  progress?: number;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

// Geometry from the Figma asset: 16×16 viewBox, circle centre (8,8), r=7.5,
// 1px stroke (track white, progress black).
const R = 7.5;
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * Small lime icon-box that surfaces a file's upload state inside a larger
 * file-upload component (e.g. a chat attachment chip). Mirrors the Figma
 * "Component 5" symbol (503:1496 Ready / 503:1495 Loading): lime background,
 * 8px radius, 16px glyph.
 *
 * - `ready`   → submit-document icon.
 * - `loading` → circular progress ring (white track + black arc) filled to
 *   `progress`%.
 *
 * Purely presentational — the parent owns interaction and labelling. Supply
 * `aria-label` (or an `aria-live` region in the parent) if this needs to
 * announce the upload state on its own.
 */
export const UploadStatus = forwardRef<HTMLSpanElement, UploadStatusProps>(function UploadStatus(
  { state = "ready", progress = 0, className, ...rest },
  ref,
) {
  const pct = Math.max(0, Math.min(100, progress));
  const dashOffset = CIRCUMFERENCE * (1 - pct / 100);

  return (
    <span ref={ref} className={clsx(styles.root, className)} {...rest}>
      {state === "loading" ? (
        <svg
          className={styles.ring}
          width={16}
          height={16}
          viewBox="0 0 16 16"
          fill="none"
          role="presentation"
          aria-hidden
          focusable="false"
        >
          <circle className={styles.ringTrack} cx={8} cy={8} r={R} strokeWidth={1} />
          <circle
            className={styles.ringProgress}
            cx={8}
            cy={8}
            r={R}
            strokeWidth={1}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
      ) : (
        <Icon name="submit-document" size={16} className={styles.icon} decorative />
      )}
    </span>
  );
});
