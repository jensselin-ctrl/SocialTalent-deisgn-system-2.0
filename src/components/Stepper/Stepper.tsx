import {
  forwardRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from "react";
import { Icon } from "../Icon";
import styles from "./Stepper.module.css";

export interface StepperProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "value" | "defaultValue" | "onChange" | "type" | "size" | "step" | "min" | "max"
  > {
  /** Controlled value. Leave undefined for uncontrolled use with `defaultValue`. */
  value?: number;
  /** Initial value for uncontrolled use. Defaults to 0. */
  defaultValue?: number;
  /** Called with the new value after an arrow click, arrow key, or committed edit. */
  onChange?: (value: number) => void;
  /** Amount each arrow click (or ArrowUp/ArrowDown key) adds/subtracts. Defaults to 5. */
  step?: number;
  /** Lower bound — values are clamped, never rejected. */
  min?: number;
  /** Upper bound — values are clamped, never rejected. */
  max?: number;
  /** Wraps the whole control; native input attrs go through. */
  className?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const clamp = (v: number, min?: number, max?: number) =>
  Math.min(max ?? Infinity, Math.max(min ?? -Infinity, v));

/**
 * Compact numeric stepper. Matches Figma 732:3770 "Stepper":
 * 0.5px border, 12/8 padding, 2px vertical, 4px radius, label/xs (10px
 * Medium) value with stacked dropdown arrows. Arrows step the value by
 * `step` (5 by default) per click; the value is also directly editable
 * (the "Start typing" / "Typing" variants).
 */
export const Stepper = forwardRef<HTMLInputElement, StepperProps>(function Stepper(
  {
    value,
    defaultValue = 0,
    onChange,
    step = 5,
    min,
    max,
    disabled,
    className,
    onBlur,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const [inner, setInner] = useState(defaultValue);
  /** Raw text while the user is typing; null when not editing. */
  const [draft, setDraft] = useState<string | null>(null);

  const current = value ?? inner;

  const commit = (next: number) => {
    const clamped = clamp(next, min, max);
    if (value === undefined) setInner(clamped);
    if (clamped !== current) onChange?.(clamped);
  };

  const stepBy = (direction: 1 | -1) => {
    setDraft(null);
    commit(current + direction * step);
  };

  const commitDraft = () => {
    if (draft !== null) {
      const parsed = Number(draft);
      if (draft.trim() !== "" && Number.isFinite(parsed)) commit(parsed);
      setDraft(null);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      commitDraft();
      stepBy(event.key === "ArrowUp" ? 1 : -1);
    } else if (event.key === "Enter") {
      commitDraft();
    }
    onKeyDown?.(event);
  };

  return (
    <div className={clsx(styles.root, disabled && styles.disabled, className)}>
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        role="spinbutton"
        aria-valuenow={current}
        aria-valuemin={min}
        aria-valuemax={max}
        disabled={disabled}
        value={draft ?? String(current)}
        onChange={(e) => {
          if (/^-?\d*$/.test(e.target.value)) setDraft(e.target.value);
        }}
        onBlur={(e) => {
          commitDraft();
          onBlur?.(e);
        }}
        onKeyDown={handleKeyDown}
        className={styles.input}
        {...rest}
      />
      <div className={styles.arrows}>
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Increase by ${step}`}
          disabled={disabled || (max !== undefined && current >= max)}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => stepBy(1)}
          className={styles.arrowButton}
        >
          <Icon name="dropdown-arrow-up" size={10} />
        </button>
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Decrease by ${step}`}
          disabled={disabled || (min !== undefined && current <= min)}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => stepBy(-1)}
          className={styles.arrowButton}
        >
          <Icon name="dropdown-arrow-down" size={10} />
        </button>
      </div>
    </div>
  );
});
