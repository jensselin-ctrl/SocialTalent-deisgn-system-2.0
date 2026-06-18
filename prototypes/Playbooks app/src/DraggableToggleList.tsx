import {
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ToggleOptionChat } from "@design-system";

export interface ToggleBlock {
  id: string;
  label: string;
  on: boolean;
}

export interface DraggableToggleListProps {
  /** Initial rows (order + toggle state). The list owns ordering after mount. */
  initial: ToggleBlock[];
  /** Optional className on the list container. */
  className?: string;
}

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
 * Wires the design-system handle (`dragHandleProps`) for both pointer drag and
 * keyboard reorder (Space/Enter lifts, ↑/↓ move, Space/Enter drops, Escape
 * reverts). An `aria-live` region announces each move; per-row toggle state is
 * preserved across reorders (rows keyed by id). Mirrors the Storybook
 * `AgentBlock` "JobPost (draggable)" story.
 */
export function DraggableToggleList({ initial, className }: DraggableToggleListProps) {
  const [items, setItems] = useState<ToggleBlock[]>(initial);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [grabbedId, setGrabbedId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const grabStartIndex = useRef(0);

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

  const onPointerDown = (e: ReactPointerEvent<HTMLSpanElement>, id: string) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setDraggingId(id);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLSpanElement>, id: string) => {
    if (draggingId !== id || !listRef.current) return;
    const rows = Array.from(
      listRef.current.querySelectorAll<HTMLElement>("[data-reorder-row]"),
    );
    const overIndex = rows.findIndex((row) => {
      const r = row.getBoundingClientRect();
      return e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (overIndex !== -1) moveTo(id, overIndex);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLSpanElement>, id: string) => {
    if (draggingId !== id) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setDraggingId(null);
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
      if (to < 0 || to >= items.length) return;
      moveTo(id, to);
      setStatus(`${label} moved to position ${to + 1} of ${items.length}.`);
    } else if (e.key === "Escape") {
      e.preventDefault();
      moveTo(id, grabStartIndex.current);
      setGrabbedId(null);
      setStatus(`Reorder cancelled. ${label} returned to position ${grabStartIndex.current + 1}.`);
    }
  };

  return (
    <div
      ref={listRef}
      className={className}
      style={{ userSelect: draggingId ? "none" : undefined }}
    >
      {items.map((b) => {
        const active = draggingId === b.id || grabbedId === b.id;
        return (
          <ToggleOptionChat
            key={b.id}
            label={b.label}
            checked={b.on}
            onChange={(checked) =>
              setItems((prev) => prev.map((x) => (x.id === b.id ? { ...x, on: checked } : x)))
            }
            data-reorder-row={b.id}
            style={{
              boxShadow: active ? "0 6px 20px rgba(0, 0, 0, 0.06)" : undefined,
              outline: grabbedId === b.id ? "2px solid var(--color-border-focus)" : undefined,
              outlineOffset: grabbedId === b.id ? 1 : undefined,
              cursor: draggingId === b.id ? "grabbing" : undefined,
              position: active ? "relative" : undefined,
              zIndex: active ? 1 : undefined,
            }}
            dragHandleProps={{
              role: "button",
              tabIndex: 0,
              "aria-hidden": undefined,
              "aria-label": `Reorder ${b.label}`,
              "aria-pressed": grabbedId === b.id,
              onPointerDown: (e) => onPointerDown(e, b.id),
              onPointerMove: (e) => onPointerMove(e, b.id),
              onPointerUp: (e) => onPointerUp(e, b.id),
              onKeyDown: (e) => onKeyDown(e, b.id, b.label),
            }}
          />
        );
      })}
      <div role="status" aria-live="polite" style={srOnly}>
        {status}
      </div>
    </div>
  );
}
