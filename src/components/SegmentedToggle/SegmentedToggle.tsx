import {
  forwardRef,
  useCallback,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import styles from "./SegmentedToggle.module.css";

export interface SegmentedToggleOption {
  value: string;
  label: string;
}

export interface SegmentedToggleProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The segments, left to right. Two or more. */
  options: SegmentedToggleOption[];
  /** Controlled selected value. */
  value?: string;
  /** Uncontrolled initial value (defaults to the first option). */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Fixed width per segment, in px. Figma uses 100; pass `null` to hug. */
  segmentWidth?: number | null;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Segmented single-select toggle — the Figma "Toggle of content" (532:2625)
 * content filter (e.g. "All" / "My playbooks"). A filled active
 * segment (neutral-10, brand-ocean in dark) slides between two-or-more options on a neutral track.
 *
 * Built as a `radiogroup` with roving focus (Arrow/Home/End move + select,
 * click selects), matching the OptionList / SelectRow pattern. Light-only —
 * the Figma frame has no dark-mode variant.
 */
export const SegmentedToggle = forwardRef<HTMLDivElement, SegmentedToggleProps>(
  function SegmentedToggle(
    { options, value, defaultValue, onChange, segmentWidth = 100, className, style, ...rest },
    ref,
  ) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<string | undefined>(
      defaultValue ?? options[0]?.value,
    );
    const selected = isControlled ? value : internalValue;

    const select = useCallback(
      (val: string) => {
        if (!isControlled) setInternalValue(val);
        onChange?.(val);
      },
      [isControlled, onChange],
    );

    const values = options.map((o) => o.value);

    const onKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, val: string) => {
      const idx = values.indexOf(val);
      if (idx < 0 || values.length === 0) return;
      let next = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % values.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + values.length) % values.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = values.length - 1;
      if (next < 0) return;
      e.preventDefault();
      const nextVal = values[next];
      select(nextVal);
      e.currentTarget
        .closest(`.${styles.root}`)
        ?.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(nextVal)}"]`)
        ?.focus();
    };

    return (
      <div
        ref={ref}
        role="radiogroup"
        className={clsx(styles.root, className)}
        style={style}
        {...rest}
      >
        {options.map((opt) => {
          const isSelected = selected === opt.value;
          const isFocusable = isSelected || (selected == null && values[0] === opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              data-value={opt.value}
              tabIndex={isFocusable ? 0 : -1}
              className={clsx(styles.segment, isSelected && styles.segmentActive)}
              style={segmentWidth == null ? undefined : { width: segmentWidth }}
              onClick={() => select(opt.value)}
              onKeyDown={(e) => onKeyDown(e, opt.value)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  },
);
