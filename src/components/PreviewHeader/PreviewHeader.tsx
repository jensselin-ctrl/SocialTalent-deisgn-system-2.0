import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon";
import { Button } from "../Button";
import { TooltipTrigger } from "../Tooltip";
import type { IconName } from "../../Icons/icons.generated";
import styles from "./PreviewHeader.module.css";

export type PreviewHeaderStatusTone = "success";

export interface PreviewHeaderStatus {
  /** Status text, e.g. "Saved". */
  label: string;
  /** Dot colour. Default `success` (emerald). */
  tone?: PreviewHeaderStatusTone;
}

export interface PreviewHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Bold title (Figma accent/sm — DemiBold 14/18). */
  title: ReactNode;
  /** Subtitle under the title (body/xs — Regular 12/16), e.g. "Updated 15 min
   *  ago". Per the 2026-07-07 Figma update the timestamp stacks under the
   *  title in the left block (was right-side meta text). */
  subtitle?: ReactNode;
  /** Leading icon name. Defaults to `show` (the eye). Pass `null` to omit it
   *  — e.g. the "Job Post Playbook" agent header has no icon. */
  icon?: IconName | null;
  /** Optional control(s) rendered after the title block — e.g. the
   *  "Change role" <Dropdown> (Figma 501:2915). Multiple controls (the
   *  "agent interview plan" variant's Change role + Change rounds) space at
   *  16px — pass them as siblings/a fragment. */
  control?: ReactNode;
  /** @deprecated Use `subtitle`. Renders in the subtitle position (under the
   *  title) since the 2026-07-07 Figma update. Ignored when `subtitle` is set. */
  meta?: ReactNode;
  /** Right-side action slot — e.g. a primary <Button> ("Deploy" / "Approve").
   *  Ignored when `status` is set. */
  action?: ReactNode;
  /** Right-side status indicator (dot + label), e.g. "Saved". When provided it
   *  replaces `meta` + `action` (Figma "Header agent" 496:1034). */
  status?: PreviewHeaderStatus;
  /** When set, renders a trailing ghost X button (Figma "Close pop up"
   *  544:1513) at the far right — used by the popup/modal header. */
  onClose?: () => void;
  /** Accessible label for the close button. Default "Close". */
  closeLabel?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Header bar for a preview/output surface — the Figma "Header left and right
 * blocks" component (509:582). One row with a left region (leading eye icon +
 * a title/subtitle column + optional control(s)) and a right region that is
 * either an `action` CTA (the "Preview" / "tt" / "agent interview plan"
 * variants — Deploy/Approve) or a `status` dot + label (the "Header agent"
 * variant — "Saved"). The "Updated 15 min ago" line renders as `subtitle`
 * under the title (moved from right-side meta text on 2026-07-07).
 *
 * Padding note: Figma's left-block variants add 80px right padding (`space/12`)
 * to leave room before the side-by-side agent block on the canvas; we keep a
 * uniform 24px (`space/7`) so the bar reads correctly at any width. Override via
 * `className`/`style` if you need the exact canvas spacing.
 */
export const PreviewHeader = forwardRef<HTMLElement, PreviewHeaderProps>(function PreviewHeader(
  { title, subtitle, icon = "show", control, meta, action, status, onClose, closeLabel = "Close", className, ...rest },
  ref,
) {
  const subtitleContent = subtitle ?? meta;
  return (
    <header ref={ref} className={clsx(styles.root, className)} {...rest}>
      <div className={styles.left}>
        <div className={styles.titleGroup}>
          {icon !== null && (
            <Icon name={icon} size={20} className={styles.icon} decorative />
          )}
          <div className={styles.textCol}>
            <p className={styles.title}>{title}</p>
            {subtitleContent != null && (
              <p className={styles.subtitle}>{subtitleContent}</p>
            )}
          </div>
        </div>
        {control != null && <div className={styles.control}>{control}</div>}
      </div>

      <div className={styles.right}>
        {status ? (
          <span className={styles.status}>
            <span
              className={clsx(styles.dot, styles[`dot-${status.tone ?? "success"}`])}
              aria-hidden
            />
            <span className={styles.statusLabel}>{status.label}</span>
          </span>
        ) : (
          action
        )}
        {onClose != null && (
          <TooltipTrigger content={closeLabel} placement="top" size="sm">
            <Button
              variant="ghost"
              size="md"
              iconOnly="x"
              aria-label={closeLabel}
              onClick={onClose}
            />
          </TooltipTrigger>
        )}
      </div>
    </header>
  );
});
