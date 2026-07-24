import {
  forwardRef,
  useId,
  type ChangeEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Icon } from "../Icon/Icon";
import { RemoveButton } from "../RemoveButton";
import { Stepper } from "../Stepper";
import { Toggle } from "../Toggle/Toggle";
import { TooltipTrigger } from "../Tooltip/TooltipTrigger";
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
  /** Hide the drag handle. Defaults to `false`. When hidden, the row's left
   *  padding grows 8 → 16px (per the Figma "Scoring rubric" rows `632:4280`,
   *  which are px-16 — the 8px left padding only exists to hug the grip). */
  hideDragHandle?: boolean;
  /** With `hideDragHandle`, keep the handle gutter instead: 40px left padding
   *  (8 + 20px grip + 12px gap) so the label lines up with sibling rows that
   *  have grips — the pinned "Master instructions" row in the Figma opened
   *  Agent blocks (`488:1332` row `488:1339` is pl-40). No effect when the
   *  handle is shown. */
  keepHandleGutter?: boolean;
  /** Hide the `Toggle` switch (Figma "Scoring rubric" rows `632:4280` — label
   *  + edit pencil only). Defaults to `false`. */
  hideToggle?: boolean;
  /** Props spread onto the drag handle — wire a DnD library's listeners here.
   *  The handle defaults to `aria-hidden` (decorative); pass interactive
   *  semantics (`role`, `tabIndex`, `aria-label`, `aria-hidden={undefined}`,
   *  pointer/key handlers) here to make it an operable reorder control. */
  dragHandleProps?: HTMLAttributes<HTMLSpanElement>;
  /** When set, renders the edit-pencil ghost button before the toggle (the
   *  Figma `475:1131` pencil action) and fires on click. The row title is
   *  static — what "edit" means (open a panel, chat, etc.) is the consumer's
   *  call; the component no longer swaps the title for an inline input
   *  (re-pulled 2026-07-15 — the typing variants were removed from Figma). */
  onEdit?: () => void;
  /** Accessible name + tooltip for the edit button. Defaults to `"Edit block"`. */
  editLabel?: string;
  /** When set, renders a small X `RemoveButton` after the toggle (the Figma
   *  `remove` variant, 2026-07-07 — "Remove file component" `631:2270`) and
   *  fires on click. */
  onRemove?: () => void;
  /** Accessible name + tooltip for the remove button. Defaults to `"Remove block"`. */
  removeLabel?: string;
  /** Interview-length value for the time-indicator row (Figma `timeIndicator`
   *  variant, added 735:4313 on 2026-07-24). Setting this (or
   *  `defaultTimeValue`) renders a second right-aligned row — label +
   *  `Stepper` + unit — and the card becomes a 16px-gap column. Controlled;
   *  omit for uncontrolled use with `defaultTimeValue`. */
  timeValue?: number;
  /** Uncontrolled initial value for the time-indicator row. */
  defaultTimeValue?: number;
  /** Fires with the new value when the time stepper changes. */
  onTimeChange?: (value: number) => void;
  /** Label before the time stepper. Defaults to `"Interview length"`. */
  timeLabel?: ReactNode;
  /** Unit after the time stepper. Defaults to `"min"`. */
  timeUnit?: ReactNode;
  /** Stepper increment per arrow click. Defaults to 5. */
  timeStep?: number;
  /** Bounds for the time stepper — values clamp, arrows disable at the bound. */
  timeMin?: number;
  timeMax?: number;
  /** Time-row alignment. `"end"` (default) right-aligns it — the base Figma
   *  symbol `475:1130`. `"start"` left-aligns it under the label with a 32px
   *  pad (8px card padding + 32 = the 40px label start next to a 20px grip +
   *  12px gap) — the row instances inside "Typical interview process steps"
   *  (`736:5418`, rows override the base row with pl `space/8`). */
  timeIndicatorAlign?: "end" | "start";
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A reorderable chat-option row. Mirrors the Figma "Toggle option chat"
 * (475:1130, re-pulled 2026-07-15): bordered white card with a drag handle, a
 * static label, and an actions group — edit pencil (`onEdit`), the `Toggle`
 * switch, and a remove X (`onRemove`), each rendered only when wired. The
 * drag handle is a visual affordance — wire actual drag-and-drop at the app
 * level via `dragHandleProps`.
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
      keepHandleGutter = false,
      hideToggle = false,
      dragHandleProps,
      onEdit,
      editLabel = "Edit block",
      onRemove,
      removeLabel = "Remove block",
      timeValue,
      defaultTimeValue,
      onTimeChange,
      timeLabel = "Interview length",
      timeUnit = "min",
      timeStep = 5,
      timeMin,
      timeMax,
      timeIndicatorAlign = "end",
      className,
      ...rest
    },
    ref,
  ) {
    const autoId = useId();
    const toggleId = id ?? autoId;
    const stepperId = `${autoId}-time`;
    const hasTimeIndicator = timeValue !== undefined || defaultTimeValue !== undefined;

    // With a visible toggle the title labels it (<label htmlFor>); without
    // one there's nothing to label, so it's a plain <span>.
    const titleContent = hideToggle ? (
      <span className={styles.label}>{label}</span>
    ) : (
      <label htmlFor={toggleId} className={styles.label}>
        {label}
      </label>
    );

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          hideDragHandle && (keepHandleGutter ? styles.noHandleGutter : styles.noHandle),
          hasTimeIndicator && styles.withTime,
          className,
        )}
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
            {onEdit != null && (
              <TooltipTrigger content={editLabel} placement="top" size="sm">
                <button
                  type="button"
                  className={styles.editButton}
                  aria-label={editLabel}
                  onClick={onEdit}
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
        {hasTimeIndicator && (
          <div className={clsx(styles.timeRow, timeIndicatorAlign === "start" && styles.timeRowStart)}>
            <label htmlFor={stepperId} className={styles.timeText}>
              {timeLabel}
            </label>
            <Stepper
              id={stepperId}
              value={timeValue}
              defaultValue={defaultTimeValue}
              onChange={onTimeChange}
              step={timeStep}
              min={timeMin}
              max={timeMax}
            />
            <span className={styles.timeText}>{timeUnit}</span>
          </div>
        )}
      </div>
    );
  },
);
