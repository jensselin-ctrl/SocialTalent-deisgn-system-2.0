import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../../Icons/icons.generated";
import { TooltipTrigger, type TooltipPlacement } from "../Tooltip/TooltipTrigger";
import styles from "./SidebarItem.module.css";

/** Ghost-button size. `normal` = 40×34 / 16px glyph; `small` = 30×24 / 14px glyph. */
export type SidebarItemSize = "normal" | "small";

export interface SidebarItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  /** Icon glyph for the rail button. */
  icon: IconName;
  /** Label — shown in the hover/focus tooltip and used as the accessible name. */
  label: string;
  /** Marks the item as the current page (persistent pear background). */
  selected?: boolean;
  /**
   * Disabled / placeholder state — a rail slot for a not-yet-available page.
   * Renders the glyph in `icon/disabled` with no hover fill, blocks activation,
   * and ignores `selected`. Uses `aria-disabled` (not the native attribute) so
   * hover/focus still fire and the tooltip can say why (e.g. "Coming soon").
   * Code-side state — no Figma spec yet.
   */
  disabled?: boolean;
  /** Button size (Figma "Size = Normal / Small"). Defaults to `"normal"`. */
  size?: SidebarItemSize;
  /** Tooltip content. Defaults to `label`. Pass `null` to suppress the tooltip. */
  tooltip?: ReactNode | null;
  /** Where the tooltip appears — `"right"` (Hover side) or `"top"` (Hover top). Defaults to `"right"`. */
  tooltipPlacement?: TooltipPlacement;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A single icon button in the {@link Sidebar} rail. Mirrors the Figma "ghost
 * hover with tooltip" CTA (`152:15`): transparent by default, pear background on
 * hover/focus/selected. Two sizes — `normal` (40×34, 16px glyph) and `small`
 * (30×24, 14px glyph). Shows a `sm` tooltip (the existing `TooltipTrigger`) with
 * the label, placed to the right (Hover side) or on top (Hover top).
 */
export const SidebarItem = forwardRef<HTMLButtonElement, SidebarItemProps>(function SidebarItem(
  { icon, label, selected = false, size = "normal", disabled = false, tooltip, tooltipPlacement = "right", className, type = "button", onClick, ...rest },
  ref,
) {
  const button = (
    <button
      ref={ref}
      type={type}
      className={clsx(
        styles.item,
        size === "small" && styles.small,
        selected && !disabled && styles.selected,
        disabled && styles.disabled,
        className,
      )}
      aria-label={label}
      aria-current={selected && !disabled ? "page" : undefined}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      {...rest}
    >
      <Icon name={icon} size={size === "small" ? 14 : 16} className={styles.icon} decorative />
    </button>
  );

  if (tooltip === null) return button;

  return (
    <TooltipTrigger content={tooltip ?? label} placement={tooltipPlacement} size="sm">
      {button}
    </TooltipTrigger>
  );
});
