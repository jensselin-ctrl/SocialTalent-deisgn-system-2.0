import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ToggleOptionChat } from "../ToggleOptionChat";
import { Button } from "../Button";
import { TooltipTrigger } from "../Tooltip/TooltipTrigger";

export interface ToggleBlock {
  id: string;
  label: string;
  on: boolean;
  /** Per-field guidelines copy (shown as the block's section in the
   *  guidelines preview). Carried as data — the list no longer collects it
   *  (the add-field ChatInput was removed from Figma, re-pulled 2026-07-15). */
  guidelines?: string;
  /** True for user-added fields. Only custom blocks show the "Remove block" X —
   *  the default playbook blocks can be toggled off but not removed. */
  custom?: boolean;
  /** Pinned row (the Figma "Master instructions" row in `488:1332` /
   *  `629:3253`): no drag handle (gutter kept so the label aligns), cannot be
   *  reordered, and other rows cannot be dropped above/onto its slot. */
  pinned?: boolean;
  /** Interview length in minutes (the Figma "Typical interview process steps"
   *  rows `736:5418`, added 2026-07-24). When set, the row shows the
   *  time-indicator `Stepper` (label-aligned, arrows step by 5) and stepping
   *  updates the item — mirrored up via `onItemsChange`. */
  minutes?: number;
}

export interface ReorderableToggleListProps {
  /** Initial rows (order + toggle state). The list owns ordering after mount. */
  initial: ToggleBlock[];
  /** Optional className on the list container. */
  className?: string;
  /** Notified whenever the rows change (reorder / toggle / add / remove), so a
   *  parent can mirror the live list — e.g. the guidelines preview reflecting
   *  which blocks are on/off. */
  onItemsChange?: (items: ToggleBlock[]) => void;
  /** When set, every row shows the edit pencil and clicking it fires this with
   *  the row — what "edit" means (open a panel, chat, …) is the consumer's
   *  call. The row title is static (Figma dropped the inline-input states,
   *  re-pulled 2026-07-15). */
  onEditItem?: (id: string, label: string) => void;
}

// Placeholder title for a freshly-added field (Figma 605:2847 / 629:3253).
const NEW_BLOCK_LABEL = "New block click to edit";

const srOnly: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

/**
 * Drag-to-reorder list of `ToggleOptionChat` rows — dependency-free.
 * Extracted from the Playbooks editors (2026-07-14); covers the Figma
 * add-new-field flows `605:2847` (Job post) + `629:3253` (Interview types),
 * re-pulled 2026-07-15: "Add" appends a static row titled "New block click
 * to edit" (rows are no longer inline-editable and the per-field guidelines
 * ChatInput is gone — wire row editing via `onEditItem`).
 *
 * Pointer drag is "commit on drop": the array order is NOT changed mid-drag, so
 * the coordinate system stays stable (no oscillation/stick). The grabbed row
 * lifts and follows the cursor — freely up AND down within a single drag — while
 * the other rows slide to open a gap at the live target slot; the reorder is
 * applied once on release.
 *
 * Move/up listeners are bound to `window` for the duration of the drag (not the
 * handle), so the drag keeps tracking no matter where the cursor goes — it does
 * not rely on pointer capture staying on the small grip.
 *
 * Keyboard: Space/Enter lifts, ↑/↓ move, Space/Enter drops, Escape reverts.
 */
export function ReorderableToggleList({ initial, className, onItemsChange, onEditItem }: ReorderableToggleListProps) {
  const [items, setItems] = useState<ToggleBlock[]>(initial);
  const nextId = useRef(0);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragY, setDragY] = useState(0); // grabbed row's offset from its origin
  const [targetIndex, setTargetIndex] = useState(-1); // slot it will drop into
  const [grabbedId, setGrabbedId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const grabStartIndex = useRef(0);

  // Pointer-drag bookkeeping, captured at pointer-down (stable during drag).
  const originIndex = useRef(-1);
  const startPointerY = useRef(0);
  const pitch = useRef(0); // row height + gap
  const midpoints = useRef<number[]>([]); // each row's vertical centre at drag start
  const targetIndexRef = useRef(-1);
  const teardown = useRef<(() => void) | null>(null);

  const moveTo = useCallback((id: string, toIndex: number) => {
    setItems((prev) => {
      const from = prev.findIndex((b) => b.id === id);
      if (from === -1) return prev;
      const to = Math.max(0, Math.min(prev.length - 1, toIndex));
      if (from === to) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  const addField = () => {
    const id = `new-${nextId.current++}`;
    setItems((prev) => [...prev, { id, label: NEW_BLOCK_LABEL, on: true, custom: true }]);
    setStatus(`${NEW_BLOCK_LABEL} added.`);
  };

  const removeField = (id: string) => {
    const removed = items.find((b) => b.id === id);
    setItems((prev) => prev.filter((b) => b.id !== id));
    setStatus(`${removed?.label || "New field"} removed.`);
  };

  // Mirror the live list up to the parent (guidelines preview reads on/off).
  useEffect(() => {
    onItemsChange?.(items);
  }, [items, onItemsChange]);

  // Clean up window listeners if the component unmounts mid-drag.
  useEffect(() => () => teardown.current?.(), []);

  const onPointerDown = (e: ReactPointerEvent<HTMLSpanElement>, id: string) => {
    if (e.button !== 0 || !listRef.current) return;
    e.preventDefault();
    const rows = Array.from(listRef.current.querySelectorAll<HTMLElement>("[data-reorder-row]"));
    const rects = rows.map((r) => r.getBoundingClientRect());
    originIndex.current = rows.findIndex((r) => r.dataset.reorderRow === id);
    midpoints.current = rects.map((r) => r.top + r.height / 2);
    pitch.current = rects.length > 1 ? rects[1].top - rects[0].top : rects[0]?.height ?? 0;
    startPointerY.current = e.clientY;
    targetIndexRef.current = originIndex.current;
    setDraggingId(id);
    setDragY(0);
    setTargetIndex(originIndex.current);

    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      setDragY(ev.clientY - startPointerY.current);
      // Target slot: how many original midpoints the cursor has crossed (in
      // either direction). Computed against the STABLE start-of-drag layout, so
      // it tracks freely up and down without oscillating.
      const origin = originIndex.current;
      let t = origin;
      for (let i = origin + 1; i < midpoints.current.length; i++) {
        if (ev.clientY > midpoints.current[i]) t = i;
        else break;
      }
      for (let i = origin - 1; i >= 0; i--) {
        if (ev.clientY < midpoints.current[i]) t = i;
        else break;
      }
      // Pinned rows can't be displaced — walk the target back toward the
      // origin until it lands on a reorderable slot.
      while (t !== origin && items[t]?.pinned) t += t < origin ? 1 : -1;
      targetIndexRef.current = t;
      setTargetIndex(t);
    };

    const finish = () => {
      const target = targetIndexRef.current;
      if (target !== -1 && target !== originIndex.current) moveTo(id, target);
      teardown.current?.();
    };

    teardown.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      teardown.current = null;
      setDraggingId(null);
      setDragY(0);
      setTargetIndex(-1);
    };

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLSpanElement>, id: string, label: string) => {
    const index = items.findIndex((b) => b.id === id);
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbedId === id) {
        setGrabbedId(null);
        setStatus(`${label} dropped at position ${index + 1} of ${items.length}.`);
      } else {
        grabStartIndex.current = index;
        setGrabbedId(id);
        setStatus(
          `${label} lifted. Position ${index + 1} of ${items.length}. Use up and down arrows to move, space to drop, escape to cancel.`,
        );
      }
      return;
    }
    if (grabbedId !== id) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const to = e.key === "ArrowUp" ? index - 1 : index + 1;
      if (to < 0 || to >= items.length || items[to].pinned) return;
      moveTo(id, to);
      setStatus(`${label} moved to position ${to + 1} of ${items.length}.`);
    } else if (e.key === "Escape") {
      e.preventDefault();
      moveTo(id, grabStartIndex.current);
      setGrabbedId(null);
      setStatus(`Reorder cancelled. ${label} returned to position ${grabStartIndex.current + 1}.`);
    }
  };

  const origin = originIndex.current;

  return (
    <>
    <div
      ref={listRef}
      className={className}
      style={{ userSelect: draggingId ? "none" : undefined }}
    >
      {items.map((b, i) => {
        const dragging = draggingId === b.id;
        // While dragging, shift the non-grabbed rows to open a gap at the target.
        let ty = 0;
        if (draggingId) {
          if (dragging) ty = dragY;
          else if (origin < targetIndex && i > origin && i <= targetIndex) ty = -pitch.current;
          else if (targetIndex < origin && i >= targetIndex && i < origin) ty = pitch.current;
        }
        const active = dragging || grabbedId === b.id;
        return (
          <ToggleOptionChat
            key={b.id}
            label={b.label}
            checked={b.on}
            hideDragHandle={b.pinned}
            keepHandleGutter={b.pinned}
            onChange={(checked) =>
              setItems((prev) => prev.map((x) => (x.id === b.id ? { ...x, on: checked } : x)))
            }
            onEdit={onEditItem ? () => onEditItem(b.id, b.label) : undefined}
            onRemove={b.custom ? () => removeField(b.id) : undefined}
            timeValue={b.minutes}
            onTimeChange={
              b.minutes !== undefined
                ? (m) =>
                    setItems((prev) => prev.map((x) => (x.id === b.id ? { ...x, minutes: m } : x)))
                : undefined
            }
            timeIndicatorAlign="start"
            data-reorder-row={b.id}
            style={{
              boxShadow: active ? "0 6px 20px rgba(0, 0, 0, 0.12)" : undefined,
              outline: grabbedId === b.id ? "2px solid var(--color-border-focus)" : undefined,
              outlineOffset: grabbedId === b.id ? 1 : undefined,
              cursor: dragging ? "grabbing" : undefined,
              transform: ty ? `translateY(${ty}px)` : undefined,
              transition: dragging ? "none" : "transform 0.16s ease",
              position: active ? "relative" : undefined,
              zIndex: dragging ? 2 : active ? 1 : undefined,
              touchAction: dragging ? "none" : undefined,
            }}
            dragHandleProps={{
              role: "button",
              tabIndex: 0,
              "aria-hidden": undefined,
              "aria-label": `Reorder ${b.label || "new field"}`,
              "aria-pressed": grabbedId === b.id,
              style: { touchAction: "none", cursor: dragging ? "grabbing" : "grab" },
              onPointerDown: (e) => onPointerDown(e, b.id),
              onKeyDown: (e) => onKeyDown(e, b.id, b.label),
            }}
          />
        );
      })}
      <div role="status" aria-live="polite" style={srOnly}>
        {status}
      </div>
    </div>
    {/* Add field — right-aligned with 16px (space/5) padding inside the card
        (Figma 605:2861), 20px below the list via the AgentBlock body gap. */}
    <div style={{ display: "flex", justifyContent: "flex-end", paddingRight: "var(--space-5)" }}>
      <TooltipTrigger content="Add field" placement="top" size="sm">
        <Button variant="ghost" size="md" iconOnly="add" aria-label="Add field" onClick={addField} />
      </TooltipTrigger>
    </div>
    </>
  );
}
