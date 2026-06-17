import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
} from "react";
import { Icon } from "../Icon";
import styles from "./SearchBar.module.css";

export interface SearchBarProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Show a clear (X) button while the field has a value. Defaults to true. */
  clearable?: boolean;
  /** Called when the X clear button is clicked. If you control `value`,
   *  reset it in the handler; otherwise the internal state clears. */
  onClear?: () => void;
  /** Stretch to fill the container instead of the standalone 320px. Use when
   *  the bar sits in a sized column (e.g. the "Model & data" AgentBlock body). */
  fullWidth?: boolean;
  className?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Search field — matches Figma 431:1045 "Search Item with tag". Renders the
 * 4 design states automatically from native input behavior:
 *
 * - `start` — empty + not focused → placeholder visible
 * - `Ready to type` — empty + focused → browser shows cursor
 * - `Typing` — has value + focused → text + cursor
 * - `TApplied` — has value → clear X button on the right
 *
 * 320×42, 0.5px border-strong, 5px radius, padding 8/16. Uses
 * `type="search"` for screen-reader semantics; the UA's built-in clear
 * button is suppressed in favour of the design's X icon.
 */
export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  {
    clearable = true,
    onClear,
    value,
    defaultValue,
    onChange,
    placeholder = "Search",
    disabled,
    fullWidth,
    className,
    ...rest
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(
    (defaultValue as string | undefined) ?? "",
  );
  const currentValue = isControlled ? (value as string) : internalValue;
  const hasValue = currentValue.length > 0;

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setInternalValue(e.target.value);
      onChange?.(e);
    },
    [isControlled, onChange],
  );

  const handleClear = useCallback(() => {
    if (!isControlled) setInternalValue("");
    onClear?.();
    inputRef.current?.focus();
  }, [isControlled, onClear]);

  return (
    <div
      className={clsx(
        styles.root,
        fullWidth && styles.fullWidth,
        hasValue && styles.filled,
        disabled && styles.disabled,
        className,
      )}
    >
      <span className={styles.icon} aria-hidden>
        <Icon name="search" size={16} />
      </span>
      {/* Search queries aren't prose — suppress the browser's spell-check
          squiggle, autocorrect, autocapitalise and autofill. Overridable via rest. */}
      <input
        ref={inputRef}
        type="search"
        value={currentValue}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className={styles.input}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        {...rest}
      />
      {clearable && hasValue && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className={styles.clear}
        >
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
});
