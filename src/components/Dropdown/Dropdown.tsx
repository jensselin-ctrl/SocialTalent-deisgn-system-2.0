import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { CountBadge } from "../CountBadge";
import { Icon } from "../Icon";
import type { IconName } from "../../Icons/icons.generated";
import { ScrollArea } from "../ScrollArea";
import { SelectItem } from "../SelectItem";
import styles from "./Dropdown.module.css";

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Optional leading icon (Figma menu-item `215:161` `iconLeft` variant).
   *  Rendered at 16px before the label. Single-select only. */
  icon?: IconName;
}

export interface DropdownSection {
  /** Section heading (Figma 215:243 "Title" window — label/sm Medium 12/16). */
  title: string;
  options: DropdownOption[];
}

export type DropdownSelection = "single" | "multi";

export type DropdownSize = "sm" | "md";

export interface DropdownProps {
  /** Trigger label — also used as the accessible name for the listbox. */
  label: string;
  options?: DropdownOption[];
  /** Titled sections (Figma 215:243 "Title" window). When provided, rows are
   *  grouped under label/sm headings; takes precedence over `options`.
   *  Single-select only — scrolling/columns are disabled. */
  sections?: DropdownSection[];
  /** Trigger text scale. `sm` (default) = label/sm 12px (filter dropdown);
   *  `md` = label/default 14px (e.g. the "Change role" header dropdown). */
  size?: DropdownSize;
  /** Selection mode. `single` (default) = Figma 215:243 single-select dropdown
   *  (menu-item rows with bg states, click-to-pick-and-close).
   *  `multi` = Figma 254:708 multi-select (checkbox rows, menu stays open,
   *  trigger shows a count badge). */
  selection?: DropdownSelection;
  /** Controlled selected values. Always an array — single-select uses
   *  `[value]` or `[]`. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (next: string[]) => void;
  /** Controlled open state. Omit for uncontrolled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  /** Trigger width; Figma default is 160px. */
  width?: number | string;
  /** Show the menu in a scrollable container when more than this many options. Default 8.
   *  Only applies in single-column mode. */
  maxVisibleItems?: number;
  /** Number of menu columns (Figma 254:708 "1/2/3/4 rows" variants). Default 1.
   *  When > 1 the menu lays out as a grid with column-flow; scrolling is disabled.
   *  Only meaningful in `selection="multi"` — Figma single-select is always 1 col. */
  columns?: 1 | 2 | 3 | 4;
  /** Action-dropdown mode (Figma "Change role" 501:2915): the trigger keeps
   *  showing `label` instead of swapping to the picked value. Single-select only. */
  staticLabel?: boolean;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Filter dropdown. Trigger uses the `combobox` ARIA pattern with
 * `aria-activedescendant`. Two modes:
 *
 * - `selection="single"` (default): one value at a time. Menu items render
 *   as menu-item rows with default/hover/selected bg states (Figma 215:161 +
 *   215:243). Click picks and closes; trigger shows the picked label.
 * - `selection="multi"`: multiple values. Menu items render as SelectItem
 *   checkbox rows (Figma 254:708). Click toggles; menu stays open; trigger
 *   shows a CountBadge.
 *
 * Keyboard:
 * - ArrowDown / Enter / Space (on trigger): open
 * - ArrowDown / ArrowUp / Home / End: move active option
 * - Enter / Space: pick or toggle the active option
 * - Escape: close, return focus to trigger
 * - Tab: close
 */
export const Dropdown = forwardRef<HTMLButtonElement, DropdownProps>(function Dropdown(
  {
    label,
    options = [],
    sections,
    size = "sm",
    selection = "single",
    value,
    defaultValue,
    onChange,
    open: controlledOpen,
    defaultOpen,
    onOpenChange,
    disabled = false,
    className,
    id,
    width = 160,
    maxVisibleItems = 8,
    columns = 1,
    staticLabel = false,
  },
  ref,
) {
  const reactId = useId();
  const baseId = id ?? reactId;
  const listboxId = `${baseId}-listbox`;
  const optionId = (idx: number) => `${baseId}-opt-${idx}`;

  const isMulti = selection === "multi";

  // Titled sections (single-select only) flatten to a single option list that
  // drives selection / keyboard nav; the grouped layout is purely visual.
  const useSections = !isMulti && sections != null && sections.length > 0;
  const allOptions = useMemo(
    () => (useSections ? sections!.flatMap((s) => s.options) : options),
    [useSections, sections, options],
  );

  const isOpenControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false);
  const open = isOpenControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isOpenControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isOpenControlled, onOpenChange],
  );

  const isValueControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string[]>(defaultValue ?? []);
  const selected = isValueControlled ? value : internalValue;

  const setSelected = useCallback(
    (next: string[]) => {
      if (!isValueControlled) setInternalValue(next);
      onChange?.(next);
    },
    [isValueControlled, onChange],
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);

  const pickOption = useCallback(
    (val: string) => {
      if (isMulti) {
        const isOn = selected.includes(val);
        setSelected(isOn ? selected.filter((v) => v !== val) : [...selected, val]);
        return;
      }
      // Single-select: replace, close, return focus.
      setSelected([val]);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [isMulti, selected, setSelected, setOpen],
  );

  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  // When opening, highlight the first selected (or first non-disabled) option.
  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }
    const firstSelected = allOptions.findIndex(
      (o) => !o.disabled && selectedRef.current.includes(o.value),
    );
    if (firstSelected >= 0) {
      setActiveIndex(firstSelected);
      return;
    }
    const firstEnabled = allOptions.findIndex((o) => !o.disabled);
    setActiveIndex(firstEnabled);
  }, [open, allOptions]);

  // Outside click + global Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const moveActive = useCallback(
    (delta: 1 | -1) => {
      if (allOptions.length === 0) return;
      let next = activeIndex < 0 ? (delta === 1 ? -1 : allOptions.length) : activeIndex;
      for (let i = 0; i < allOptions.length; i++) {
        next = (next + delta + allOptions.length) % allOptions.length;
        if (!allOptions[next].disabled) {
          setActiveIndex(next);
          return;
        }
      }
    },
    [activeIndex, allOptions],
  );

  const onTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveActive(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveActive(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = allOptions.findIndex((o) => !o.disabled);
      if (first >= 0) setActiveIndex(first);
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = allOptions.length - 1; i >= 0; i--) {
        if (!allOptions[i].disabled) {
          setActiveIndex(i);
          break;
        }
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const opt = allOptions[activeIndex];
      if (opt && !opt.disabled) pickOption(opt.value);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const count = selected.length;
  const multiColumn = isMulti && columns > 1;
  const scrolling = !multiColumn && !useSections && allOptions.length > maxVisibleItems;
  const rowsPerColumn = multiColumn
    ? Math.ceil(allOptions.length / columns)
    : allOptions.length;

  // Trigger label: single-select shows picked value; multi-select stays static.
  // `staticLabel` forces the action-dropdown look (always shows `label`).
  const triggerText =
    !isMulti && !staticLabel && selected.length > 0
      ? allOptions.find((o) => o.value === selected[0])?.label ?? label
      : label;

  const renderOption = (opt: DropdownOption, idx: number): ReactNode => {
    const isSelected = selected.includes(opt.value);
    return (
      <li
        key={opt.value}
        id={optionId(idx)}
        role="option"
        aria-selected={isSelected}
        aria-disabled={opt.disabled || undefined}
        className={clsx(
          styles.item,
          isMulti ? styles.itemMulti : styles.itemSingle,
          !isMulti && isSelected && styles.itemSingleSelected,
          opt.disabled && styles.itemDisabled,
        )}
        onMouseDown={(e) => {
          // keep focus on trigger
          e.preventDefault();
        }}
        onClick={() => {
          if (!opt.disabled) pickOption(opt.value);
        }}
      >
        {isMulti ? (
          <>
            <SelectItem type="check" selected={isSelected} />
            <span>{opt.label}</span>
          </>
        ) : (
          <>
            <span className={styles.itemContent}>
              {opt.icon && (
                <Icon name={opt.icon} size={16} className={styles.itemIcon} decorative />
              )}
              <span className={styles.itemLabel}>{opt.label}</span>
            </span>
            {isSelected && (
              <Icon name="check" size={12} className={styles.check} decorative />
            )}
          </>
        )}
      </li>
    );
  };

  // Titled sections render as `role="group"`s; the running index keeps each
  // option's id/active-descendant aligned with the flattened `allOptions`.
  let sectionOffset = 0;
  const listChildren: ReactNode = useSections
    ? sections!.map((section, si) => {
        const titleId = `${baseId}-sec-${si}`;
        const start = sectionOffset;
        sectionOffset += section.options.length;
        return (
          <li key={titleId} role="presentation" className={styles.section}>
            <span id={titleId} className={styles.sectionTitle}>
              {section.title}
            </span>
            <ul role="group" aria-labelledby={titleId} className={styles.sectionItems}>
              {section.options.map((opt, li) => renderOption(opt, start + li))}
            </ul>
          </li>
        );
      })
    : allOptions.map((opt, idx) => renderOption(opt, idx));

  const list: ReactNode = (
    <ul
      id={listboxId}
      role="listbox"
      aria-multiselectable={isMulti || undefined}
      aria-label={label}
      className={clsx(
        styles.list,
        isMulti ? styles.listMulti : styles.listSingle,
        useSections && styles.listTitled,
        scrolling && styles.embedded,
        multiColumn && styles.grid,
      )}
      style={
        multiColumn
          ? ({
              "--dropdown-cols": columns,
              "--dropdown-rows": rowsPerColumn,
            } as React.CSSProperties)
          : undefined
      }
    >
      {listChildren}
    </ul>
  );

  return (
    <div
      ref={rootRef}
      className={clsx(styles.root, className)}
      style={{ width }}
    >
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-label={label}
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        onKeyDown={onTriggerKeyDown}
        className={clsx(styles.trigger, size === "md" && styles.triggerMd, open && styles.open)}
      >
        <span className={styles.label}>{triggerText}</span>
        <span className={styles.indicators}>
          {isMulti && count > 0 && !open && (
            <CountBadge count={count} aria-label={`${count} selected`} />
          )}
          <span className={styles.arrow} aria-hidden>
            <Icon name={open ? "dropdown-arrow-up" : "dropdown-arrow-down"} size={16} />
          </span>
        </span>
      </button>
      {open && (
        <div className={clsx(styles.menu, multiColumn && styles.menuAuto)}>
          {scrolling ? (
            <ScrollArea size="thin" className={styles.menuScroll}>
              {list}
            </ScrollArea>
          ) : (
            list
          )}
        </div>
      )}
    </div>
  );
});
