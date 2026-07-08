import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Icon } from "../Icon/Icon";
import { RemoveButton } from "../RemoveButton";
import { Toggle } from "../Toggle/Toggle";
import { TooltipTrigger } from "../Tooltip/TooltipTrigger";
import styles from "./ToggleOptionChat.module.css";

export interface ToggleOptionChatProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Row label (label/default). When `editable`, pass a string. */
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
  /** Hide the drag handle. Defaults to `false`. When hidden, the row's left
   *  padding grows 8 → 16px (per the Figma "Scoring rubric" rows `632:4280`,
   *  which are px-16 — the 8px left padding only exists to hug the grip). */
  hideDragHandle?: boolean;
  /** Hide the `Toggle` switch (Figma "Scoring rubric" rows `632:4280` — label
   *  + edit pencil only). Defaults to `false`. */
  hideToggle?: boolean;
  /** Props spread onto the drag handle — wire a DnD library's listeners here.
   *  The handle defaults to `aria-hidden` (decorative); pass interactive
   *  semantics (`role`, `tabIndex`, `aria-label`, `aria-hidden={undefined}`,
   *  pointer/key handlers) here to make it an operable reorder control. */
  dragHandleProps?: HTMLAttributes<HTMLSpanElement>;
  /** Show an edit-pencil button that turns the title into an inline text field
   *  (Figma "Toggle option chat" `475:1131`). Requires a string `label`. */
  editable?: boolean;
  /** Start in the inline-edit state (e.g. a freshly-added field — the Figma
   *  "start typing" row). Requires `editable`. Defaults to `false`. */
  defaultEditing?: boolean;
  /** Fires when an inline title edit is committed (Enter or blur). */
  onLabelChange?: (value: string) => void;
  /** Accessible name + tooltip for the edit button. Defaults to `"Edit title"`. */
  editLabel?: string;
  /** When set, renders a small X `RemoveButton` after the toggle (the Figma
   *  `remove` variant, 2026-07-07 — "Remove file component" `631:2270`) and
   *  fires on click. */
  onRemove?: () => void;
  /** Accessible name + tooltip for the remove button. Defaults to `"Remove block"`. */
  removeLabel?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A reorderable chat-option row. Mirrors the Figma "Toggle option chat"
 * (475:1130): bordered white card with a drag handle, a label, and the
 * `Toggle` switch on the right. The drag handle is a visual affordance — wire
 * actual drag-and-drop at the app level via `dragHandleProps`.
 *
 * With `editable` (Figma `475:1131`), an edit-pencil ghost button sits before
 * the toggle; clicking it turns the title into an inline text field (Enter or
 * blur commits, Escape cancels). Commits fire `onLabelChange`.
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
      hideToggle = false,
      dragHandleProps,
      editable = false,
      defaultEditing = false,
      onLabelChange,
      editLabel = "Edit title",
      onRemove,
      removeLabel = "Remove block",
      className,
      ...rest
    },
    ref,
  ) {
    const autoId = useId();
    const toggleId = id ?? autoId;

    // Inline-title editing state (only used when `editable`). The committed
    // title tracks the `label` prop but stays editable in place; external
    // `label` changes re-seed it.
    const labelStr = typeof label === "string" ? label : "";
    const [title, setTitle] = useState(labelStr);
    const lastLabel = useRef(labelStr);
    if (labelStr !== lastLabel.current) {
      lastLabel.current = labelStr;
      setTitle(labelStr);
    }
    const [editing, setEditing] = useState(editable && defaultEditing);
    const [draft, setDraft] = useState(labelStr);
    const inputRef = useRef<HTMLInputElement>(null);
    const cancelling = useRef(false);

    // Focus the field and drop the caret at the end when editing begins.
    useEffect(() => {
      if (editing && inputRef.current) {
        const el = inputRef.current;
        el.focus();
        const end = el.value.length;
        el.setSelectionRange(end, end);
      }
    }, [editing]);

    const startEditing = () => {
      setDraft(title);
      setEditing(true);
    };
    const commit = () => {
      setEditing(false);
      const next = draft.trim();
      if (next && next !== title) {
        setTitle(next);
        onLabelChange?.(next);
      }
    };
    const cancel = () => {
      cancelling.current = true;
      setEditing(false);
      setDraft(title);
    };
    const handleBlur = () => {
      if (cancelling.current) {
        cancelling.current = false;
        return;
      }
      commit();
    };
    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
    };

    let titleContent: ReactNode;
    if (editable && editing) {
      titleContent = (
        <input
          ref={inputRef}
          type="text"
          className={styles.titleInput}
          value={draft}
          aria-label={editLabel}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />
      );
    } else if (editable) {
      titleContent = <span className={styles.label}>{title}</span>;
    } else if (hideToggle) {
      // No toggle to point a <label htmlFor> at.
      titleContent = <span className={styles.label}>{label}</span>;
    } else {
      titleContent = (
        <label htmlFor={toggleId} className={styles.label}>
          {label}
        </label>
      );
    }

    return (
      <div
        ref={ref}
        className={clsx(styles.root, hideDragHandle && styles.noHandle, className)}
        {...rest}
      >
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
            <div className={styles.titleWrap}>{titleContent}</div>
          </div>
          <div className={styles.actions}>
            {editable && (
              <TooltipTrigger content={editLabel} placement="top" size="sm">
                <button
                  type="button"
                  className={styles.editButton}
                  aria-label={editLabel}
                  onClick={startEditing}
                >
                  <Icon name="edit-pencil" size={14} decorative />
                </button>
              </TooltipTrigger>
            )}
            {!hideToggle && (
              <Toggle
                id={toggleId}
                checked={checked}
                defaultChecked={defaultChecked}
                onChange={onChange}
                disabled={disabled}
                aria-label={editable ? title || editLabel : undefined}
              />
            )}
            {onRemove != null && (
              <RemoveButton
                tooltip={removeLabel}
                aria-label={removeLabel}
                onClick={onRemove}
              />
            )}
          </div>
        </div>
      </div>
    );
  },
);
