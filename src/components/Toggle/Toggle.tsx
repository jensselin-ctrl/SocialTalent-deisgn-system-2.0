import {
  forwardRef,
  useCallback,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import styles from "./Toggle.module.css";

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "role" | "checked" | "defaultChecked" | "onChange" | "children"
>;

export interface ToggleProps extends NativeInputProps {
  /** Controlled on/off state. Omit for uncontrolled. */
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /**
   * Optional label rendered beside the switch. When present it becomes the
   * accessible name; when omitted, supply `aria-label` via `inputProps`.
   */
  children?: ReactNode;
  className?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * On/off switch matching Figma "Toggle" (470:526). A visually-hidden native
 * checkbox (`role="switch"`) drives state, focus, keyboard activation, and
 * form submission; the track + knob are purely visual.
 *
 * Off → track `--color-toggle-track-off` (neutral), knob left.
 * On  → track `--color-toggle-track-on` (emerald), knob slides right.
 */
export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(function Toggle(
  { checked, defaultChecked, onChange, disabled = false, children, className, ...inputProps },
  ref,
) {
  const isControlled = checked !== undefined;
  const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false);
  const isChecked = isControlled ? checked : internalChecked;

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setInternalChecked(e.target.checked);
      onChange?.(e.target.checked, e);
    },
    [isControlled, onChange],
  );

  return (
    <label className={clsx(styles.root, disabled && styles.disabled, className)}>
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        checked={isChecked}
        onChange={handleChange}
        disabled={disabled}
        className={styles.input}
        {...inputProps}
      />
      <span className={styles.track} aria-hidden="true">
        <span className={styles.knob} />
      </span>
      {children != null && <span className={styles.label}>{children}</span>}
    </label>
  );
});
