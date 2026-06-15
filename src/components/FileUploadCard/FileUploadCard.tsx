import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { UploadStatus, type UploadStatusState } from "../UploadStatus";
import { RemoveButton } from "../RemoveButton";
import styles from "./FileUploadCard.module.css";

export interface FileUploadCardProps extends HTMLAttributes<HTMLDivElement> {
  /** File name shown on the first line (label/sm). */
  fileName: string;
  /** Secondary line under the name, e.g. "Document" (body/xs). Optional. */
  fileType?: string;
  /** Upload state, forwarded to the `UploadStatus` box. Defaults to `"ready"`. */
  state?: UploadStatusState;
  /** Upload progress 0–100, forwarded to `UploadStatus` while loading. */
  progress?: number;
  /** Called when the remove (X) button is clicked. */
  onRemove?: () => void;
  /** Hide the remove button. Defaults to `false`. */
  hideRemove?: boolean;
  /** Tooltip for the remove button. Defaults to "Remove item" (per Figma). */
  removeTooltip?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Uploaded-file chip for the chat — composes `UploadStatus` (the lime
 * progress/ready box), the file name + type, and a `RemoveButton`. Mirrors
 * the Figma "Document upload" component (503:2333): white card, 0.5px subtle
 * border, 8px radius, 8px padding, 12px gap to the remove button.
 */
export const FileUploadCard = forwardRef<HTMLDivElement, FileUploadCardProps>(function FileUploadCard(
  { fileName, fileType, state = "ready", progress, onRemove, hideRemove = false, removeTooltip, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={clsx(styles.root, className)} {...rest}>
      <div className={styles.main}>
        <UploadStatus state={state} progress={progress} className={styles.status} />
        <div className={styles.text}>
          <p className={styles.name}>{fileName}</p>
          {fileType && <p className={styles.type}>{fileType}</p>}
        </div>
      </div>
      {!hideRemove && (
        <RemoveButton
          onClick={onRemove}
          aria-label={`Remove ${fileName}`}
          tooltip={removeTooltip}
        />
      )}
    </div>
  );
});
