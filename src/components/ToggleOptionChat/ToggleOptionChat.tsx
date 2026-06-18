import {
  forwardRef,
  useId,
  type ChangeEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Icon } from "../Icon/Icon";
import { Toggle } from "../Toggle/Toggle";
import styles from "./ToggleOptionChat.module.css";

export interface ToggleOptionChatProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Row label (label/default). */
  label: ReactNode;
  /** Controlled toggle state. Omit for uncontrolled. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Fires when the toggle changes. */
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /** Disable the toggle. */
  disabled?: boolean;
  /** `id` for the toggle input (auto-generated if omitted). */
  id?: string;
  /** Hide the drag handle. Defaults to `false`. */
  hideDragHandle?: boolean;
  /** Props spread onto the drag handle — wire a DnD library's listeners here.
   *  The handle defaults to `aria-hidden` (decorative); pass interactive
   *  semantics (`role`, `tabIndex`, `aria-label`, `aria-hidden={undefined}`,
   *  pointer/key handlers) here to make it an operable reorder control. */
  dragHandleProps?: HTMLAttributes<HTMLSpanElement>;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A reorderable chat-option row. Mirrors the Figma "Toggle option chat"
 * (475:1130): bordered white card with a drag handle, a label, and the
 * `Toggle` switch on the right. The drag handle is a visual affordance — wire
 * actual drag-and-drop at the app level via `dragHandleProps`.
 */
export const ToggleOptionChat = forwardRef<HTMLDivElement, ToggleOptionChatProps>(
  function ToggleOptionChat(
    {
      label,
      checked,
      defaultChecked,
      onChange,
      disabled = false,
      id,
      hideDragHandle = false,
      dragHandleProps,
      className,
      ...rest
    },
    ref,
  ) {
    const autoId = useId();
    const toggleId = id ?? autoId;

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div className={styles.inner}>
          <div className={styles.left}>
            {!hideDragHandle && (
              <span
                aria-hidden="true"
                {...dragHandleProps}
                className={clsx(styles.dragHandle, dragHandleProps?.className)}
              >
                <Icon name="drag" size={20} decorative />
              </span>
            )}
            <label htmlFor={toggleId} className={styles.label}>
              {label}
            </label>
          </div>
          <Toggle
            id={toggleId}
            checked={checked}
            defaultChecked={defaultChecked}
            onChange={onChange}
            disabled={disabled}
          />
        </div>
      </div>
    );
  },
);
