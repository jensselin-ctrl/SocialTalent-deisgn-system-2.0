import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import { TooltipTrigger } from "../Tooltip/TooltipTrigger";
import styles from "./RemoveButton.module.css";

export interface RemoveButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Hover/focus tooltip text. Defaults to "Remove item" (per Figma). Pass
   * `null` to suppress the tooltip.
   */
  tooltip?: ReactNode;
  /** Accessible label. Defaults to "Remove item". */
  "aria-label"?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Small X button used to remove an item — e.g. the remove control on an
 * uploaded-file chip in the chat. Mirrors the Figma "Remove file component"
 * (503:2324 Default / 503:2323 hover): 12×12 ghost box with an 8px X; on
 * hover the box fills with the ghost hover tint and a "Remove item" tooltip
 * appears to the right.
 *
 * All colours come from the mode-aware ghost-button tokens, so dark mode
 * (ocean box / white X / forest hover) resolves automatically.
 */
export const RemoveButton = forwardRef<HTMLButtonElement, RemoveButtonProps>(function RemoveButton(
  { tooltip = "Remove item", className, type = "button", "aria-label": ariaLabel = "Remove item", ...rest },
  ref,
) {
  const button = (
    <button
      ref={ref}
      type={type}
      className={clsx(styles.root, className)}
      aria-label={ariaLabel}
      {...rest}
    >
      <Icon name="x" size={8} className={styles.icon} decorative />
    </button>
  );

  if (tooltip == null) return button;

  return (
    <TooltipTrigger content={tooltip} placement="right" size="sm">
      {button}
    </TooltipTrigger>
  );
});
