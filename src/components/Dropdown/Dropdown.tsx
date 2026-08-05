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
  /** @deprecated The 2026-07-08 Figma pull unified the trigger label to
   *  label/default 14/18 at every size (182:299 no longer references label/sm),
   *  so `sm` and `md` render identically. Kept for API compat. */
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
  /** Hug-width trigger (Figma "number dropdown" variant 632:3150/632:3154):
   *  the trigger shrinks to its content with an 80px min-width — for compact
   *  numeric values. Ignores `width`. */
  hug?: boolean;
  /** Type-to-filter (Figma "Open start typing" 483:545 / "Open typing" 483:977):
   *  when open, the trigger swaps to a text input; typing filters the option
   *  list (case-insensitive substring on labels). */
  searchable?: boolean;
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
 * Trigger variants: `hug` = compact hug-width "number dropdown"
 * (632:3150/632:3154); `searchable` = type-to-filter — the open trigger swaps
 * to a text input that filters the list (483:545/483:977).
 *
 * Keyboard:
 * - ArrowDown / Enter / Space (on trigger): open
 * - ArrowDown / ArrowUp / Home / End: move active option
 * - Enter / Space: pick or toggle the active option
 * - Escape: close, return focus to trigger
 * - Tab: close
 */

/** Nearest ancestor that actually scrolls vertically, else the document
 *  scroller — the box the open/close scroll choreography moves. */
function nearestScroller(el: HTMLElement): HTMLElement {
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight) {
      const oy = getComputedStyle(p).overflowY;
      if (oy === "auto" || oy === "scroll") return p;
    }
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}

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
    hug = false,
    searchable = false,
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

  // Type-to-filter query (searchable mode). Cleared whenever the menu closes.
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const q = query.trim().toLowerCase();
  const filtering = searchable && q !== "";

  // The lists actually shown (and keyboard-navigated). Without filtering these
  // are identical to `sections` / `allOptions`.
  const visibleSections = useMemo(() => {
    if (!useSections) return null;
    if (!filtering) return sections!;
    return sections!
      .map((s) => ({
        ...s,
        options: s.options.filter((o) => o.label.toLowerCase().includes(q)),
      }))
      .filter((s) => s.options.length > 0);
  }, [useSections, sections, filtering, q]);

  const visibleOptions = useMemo(() => {
    if (visibleSections) return visibleSections.flatMap((s) => s.options);
    if (!filtering) return allOptions;
    return allOptions.filter((o) => o.label.toLowerCase().includes(q));
  }, [visibleSections, filtering, allOptions, q]);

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
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // In searchable mode the trigger button is unmounted while open, so closing
  // refocuses it via this flag + the effect below (after it remounts).
  const refocusTrigger = useRef(false);
  useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);

  useEffect(() => {
    if (open) {
      if (searchable) inputRef.current?.focus();
    } else if (refocusTrigger.current) {
      refocusTrigger.current = false;
      triggerRef.current?.focus();
    }
  }, [open, searchable]);

  // ---- Menu scroll choreography (Jens, 2026-08-05) -----------------------
  // Opening can scroll the page down to reveal the window (`block: "nearest"`
  // moves the nearest scrollable ancestor minimally; `.menu`'s scroll-margin
  // and its ::after tail provide the 20px clearance). Closing gives that
  // space back. Both directions glide: the menu therefore stays MOUNTED
  // through a short exit phase (`menuMounted` lags `open`), because
  // unmounting immediately would shrink the scrollable area and snap-clamp
  // the scroll position with no animation. Under prefers-reduced-motion both
  // directions are instant and the exit phase collapses to unmount-now.
  const [menuMounted, setMenuMounted] = useState(open);
  const [menuClosing, setMenuClosing] = useState(false);
  const closeCleanup = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (open) {
      // Reopening mid-exit cancels the glide and keeps the menu mounted.
      closeCleanup.current?.();
      closeCleanup.current = null;
      setMenuClosing(false);
      setMenuMounted(true);
      return;
    }
    const menu = menuRef.current;
    if (!menuMounted || !menu) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMenuMounted(false);
      return;
    }

    // Where will the scroll clamp once the window is gone? Measured by hiding
    // the menu for one synchronous layout pass — nothing paints in between.
    const scroller = nearestScroller(menu);
    const prevDisplay = menu.style.display;
    menu.style.display = "none";
    const maxWithout = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    menu.style.display = prevDisplay;

    const needsReturn = scroller.scrollTop > maxWithout;
    setMenuClosing(true);
    if (needsReturn) scroller.scrollTo({ top: maxWithout, behavior: "smooth" });

    // Unmount when the glide lands — "scrollend" where supported, the timer
    // everywhere else — or after the exit fade alone when nothing scrolls.
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      closeCleanup.current = null;
      setMenuClosing(false);
      setMenuMounted(false);
    };
    const target: EventTarget = scroller === document.scrollingElement ? window : scroller;
    const timer = window.setTimeout(finish, needsReturn ? 700 : 140);
    if (needsReturn) target.addEventListener("scrollend", finish, { once: true });
    closeCleanup.current = () => {
      window.clearTimeout(timer);
      target.removeEventListener("scrollend", finish);
    };
  }, [open, menuMounted]);

  // The reveal runs on the commit that actually attached the menu (mounting
  // lags `open` by one render). Synchronous, no rAF — throttled frames
  // (background tab, embedded pane) would silently swallow the scroll.
  useEffect(() => {
    if (!open || !menuMounted) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    menuRef.current?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }, [open, menuMounted]);

  const pickOption = useCallback(
    (val: string) => {
      if (isMulti) {
        const isOn = selected.includes(val);
        setSelected(isOn ? selected.filter((v) => v !== val) : [...selected, val]);
        return;
      }
      // Single-select: replace, close, return focus.
      setSelected([val]);
      refocusTrigger.current = true;
      setOpen(false);
    },
    [isMulti, selected, setSelected, setOpen],
  );

  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  // When opening (or when filtering changes the visible list), highlight the
  // first selected (or first non-disabled) visible option.
  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }
    const firstSelected = visibleOptions.findIndex(
      (o) => !o.disabled && selectedRef.current.includes(o.value),
    );
    if (firstSelected >= 0) {
      setActiveIndex(firstSelected);
      return;
    }
    const firstEnabled = visibleOptions.findIndex((o) => !o.disabled);
    setActiveIndex(firstEnabled);
  }, [open, visibleOptions]);

  // Outside click + global Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        refocusTrigger.current = true;
        setOpen(false);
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
      if (visibleOptions.length === 0) return;
      let next = activeIndex < 0 ? (delta === 1 ? -1 : visibleOptions.length) : activeIndex;
      for (let i = 0; i < visibleOptions.length; i++) {
        next = (next + delta + visibleOptions.length) % visibleOptions.length;
        if (!visibleOptions[next].disabled) {
          setActiveIndex(next);
          return;
        }
      }
    },
    [activeIndex, visibleOptions],
  );

  const onTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      } else if (
        searchable &&
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        // Printable char on a closed searchable trigger: open + seed the query.
        e.preventDefault();
        setQuery(e.key);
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
      const first = visibleOptions.findIndex((o) => !o.disabled);
      if (first >= 0) setActiveIndex(first);
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = visibleOptions.length - 1; i >= 0; i--) {
        if (!visibleOptions[i].disabled) {
          setActiveIndex(i);
          break;
        }
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const opt = visibleOptions[activeIndex];
      if (opt && !opt.disabled) pickOption(opt.value);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  // Searchable-mode input: same list navigation, but Space types a space and
  // Home/End move the text caret (standard editable-combobox behaviour).
  const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveActive(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveActive(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const opt = visibleOptions[activeIndex];
      if (opt && !opt.disabled) pickOption(opt.value);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const count = selected.length;
  const multiColumn = isMulti && columns > 1;
  const scrolling = !multiColumn && !useSections && visibleOptions.length > maxVisibleItems;
  const rowsPerColumn = multiColumn
    ? Math.ceil(visibleOptions.length / columns)
    : visibleOptions.length;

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
  const listChildren: ReactNode = visibleSections
    ? visibleSections.map((section, si) => {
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
    : visibleOptions.map((opt, idx) => renderOption(opt, idx));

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

  const triggerClass = clsx(
    styles.trigger,
    size === "md" && styles.triggerMd,
    hug && styles.triggerHug,
    open && styles.open,
  );

  return (
    <div
      ref={rootRef}
      className={clsx(styles.root, className)}
      style={{ width: hug ? undefined : width }}
    >
      {searchable && open ? (
        /* Type-to-filter (Figma 483:545 / 483:977) — the open trigger is a
           text input; the moss active stroke comes from `.open`. */
        <div
          className={clsx(triggerClass, styles.searchOpen)}
          onClick={() => inputRef.current?.focus()}
        >
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded
            aria-controls={listboxId}
            aria-haspopup="listbox"
            aria-autocomplete="list"
            aria-label={label}
            aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
            className={styles.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <span className={styles.indicators}>
            <span className={styles.arrow} aria-hidden>
              <Icon name="dropdown-arrow-up" size={20} />
            </span>
          </span>
        </div>
      ) : (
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
          className={triggerClass}
        >
          <span className={styles.label}>{triggerText}</span>
          <span className={styles.indicators}>
            {isMulti && count > 0 && !open && (
              <CountBadge count={count} aria-label={`${count} selected`} />
            )}
            <span className={styles.arrow} aria-hidden>
              <Icon name={open ? "dropdown-arrow-up" : "dropdown-arrow-down"} size={20} />
            </span>
          </span>
        </button>
      )}
      {menuMounted && (
        <div
          ref={menuRef}
          aria-hidden={menuClosing || undefined}
          className={clsx(
            styles.menu,
            multiColumn && styles.menuAuto,
            scrolling && styles.menuScrolling,
            hug && styles.menuHug,
            menuClosing && styles.menuClosing,
          )}
        >
          {scrolling ? (
            <ScrollArea
              size="thin"
              className={clsx(styles.menuScroll, !isMulti && styles.menuScrollTight)}
            >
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
