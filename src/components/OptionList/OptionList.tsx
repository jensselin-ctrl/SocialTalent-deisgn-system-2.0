import {
  forwardRef,
  useCallback,
  useMemo,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Icon } from "../Icon";
import type { IconName } from "../../Icons/icons.generated";
import styles from "./OptionList.module.css";

export interface OptionListOption {
  value: string;
  label: string;
  /** Optional leading icon (16px) — inherits the row colour via currentColor. */
  icon?: IconName;
  disabled?: boolean;
}

export interface OptionListSection {
  title: string;
  options: OptionListOption[];
}

export interface OptionListProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options?: OptionListOption[];
  /** Titled groups (Figma 494:886 — the inline "Dropdown window"). Takes
   *  precedence over `options`. */
  sections?: OptionListSection[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Inline single-select option list — the always-open "Dropdown window"
 * (Figma 494:886) used in the Model & Data Choice agent block. Renders a
 * bordered/elevated box of selectable rows (snow default, pistache hover,
 * forest + white check selected), optionally grouped under label/sm titles.
 *
 * Implemented as a `radiogroup` with roving focus: Arrow keys move and select,
 * click selects. Mirrors the Dropdown single-select menu-item visuals (shared
 * `menuItem/*` tokens) but stays open and inline rather than in a popup.
 */
export const OptionList = forwardRef<HTMLDivElement, OptionListProps>(function OptionList(
  { options = [], sections, value, defaultValue, onChange, className, ...rest },
  ref,
) {
  const useSections = sections != null && sections.length > 0;
  const allOptions = useMemo(
    () => (useSections ? sections!.flatMap((s) => s.options) : options),
    [useSections, sections, options],
  );

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue);
  const selected = isControlled ? value : internalValue;

  const select = useCallback(
    (val: string) => {
      if (!isControlled) setInternalValue(val);
      onChange?.(val);
    },
    [isControlled, onChange],
  );

  const enabled = allOptions.filter((o) => !o.disabled).map((o) => o.value);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, val: string) => {
    const idx = enabled.indexOf(val);
    if (idx < 0 || enabled.length === 0) return;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % enabled.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const nextVal = enabled[next];
    select(nextVal);
    e.currentTarget
      .closest(`.${styles.root}`)
      ?.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(nextVal)}"]`)
      ?.focus();
  };

  const renderOption = (opt: OptionListOption): ReactNode => {
    const isSelected = selected === opt.value;
    const isFocusable = isSelected || (selected == null && enabled[0] === opt.value);
    return (
      <button
        key={opt.value}
        type="button"
        role="radio"
        aria-checked={isSelected}
        disabled={opt.disabled}
        data-value={opt.value}
        tabIndex={isFocusable ? 0 : -1}
        className={clsx(styles.item, isSelected && styles.itemSelected, opt.disabled && styles.itemDisabled)}
        onClick={() => !opt.disabled && select(opt.value)}
        onKeyDown={(e) => onKeyDown(e, opt.value)}
      >
        <span className={styles.itemContent}>
          {opt.icon && <Icon name={opt.icon} size={16} className={styles.itemIcon} decorative />}
          <span className={styles.itemLabel}>{opt.label}</span>
        </span>
        {isSelected && <Icon name="check" size={12} className={styles.check} decorative />}
      </button>
    );
  };

  return (
    <div ref={ref} role="radiogroup" className={clsx(styles.root, className)} {...rest}>
      {useSections ? (
        sections!.map((section, si) => (
          <div key={si} className={styles.section}>
            <p className={styles.sectionTitle}>{section.title}</p>
            <div className={styles.items}>{section.options.map(renderOption)}</div>
          </div>
        ))
      ) : (
        <div className={styles.items}>{allOptions.map(renderOption)}</div>
      )}
    </div>
  );
});
