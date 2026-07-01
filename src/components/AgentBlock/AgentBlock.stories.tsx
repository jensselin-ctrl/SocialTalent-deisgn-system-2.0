import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AgentBlock } from "./AgentBlock";
import { ToggleOptionChat } from "../ToggleOptionChat";
import { SearchBar } from "../SearchBar";
import { OptionList, type OptionListSection } from "../OptionList";
import { ChatInput } from "../ChatInput";
import { Button } from "../Button";
import { TooltipTrigger } from "../Tooltip";

const meta: Meta<typeof AgentBlock> = {
  title: "Components/AgentBlock",
  component: AgentBlock,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof AgentBlock>;

/** Figma cards are 445px wide. */
const Frame = ({ children }: { children: React.ReactNode }) => (
  <main style={{ width: 445 }}>
    <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
      AgentBlock
    </h1>
    {children}
  </main>
);

const JOB_POST_BLOCKS = [
  { label: "About the company", checked: true },
  { label: "About the role", checked: true },
  { label: "Responsibilities", checked: true },
  { label: "Minimum requirements", checked: true },
  { label: "Preferred qualifications", checked: false },
  { label: "Legal, data privacy and compliance", checked: true },
];

const MODEL_SECTIONS: OptionListSection[] = [
  {
    title: "Data is processed within SocialTalent's infrastructure",
    options: [
      { value: "st-openai", label: "SocialTalent Models powered by OpenAI", icon: "openai" },
      { value: "st-anthropic-1", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" },
      { value: "st-anthropic-2", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" },
      { value: "st-anthropic-3", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" },
    ],
  },
  {
    title: "Your data stays in your environment and is processed there",
    options: [
      { value: "connect-openai", label: "Connect my OpenAI", icon: "openai" },
      { value: "connect-anthropic", label: "Connect my Anthropic", icon: "anthropic" },
    ],
  },
];

const MAKE_IT_YOURS_PLACEHOLDER =
  "Add company guidelines to ensure every job post meets your company's standards…";

/** Collapsed — every block type shares this header (title + info + chevron). */
export const Closed: Story = {
  render: () => (
    <Frame>
      <AgentBlock title="Job Post Blocks" info="Pick which sections the agent writes." />
    </Frame>
  ),
};

/** Job post — a reorderable list of ToggleOptionChat rows (4px apart). */
export const JobPost: Story = {
  render: () => (
    <Frame>
      <AgentBlock title="Job Post Blocks" info="Pick which sections the agent writes." defaultOpen>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {JOB_POST_BLOCKS.map((b) => (
            <ToggleOptionChat key={b.label} label={b.label} defaultChecked={b.checked} />
          ))}
        </div>
      </AgentBlock>
    </Frame>
  ),
};

/**
 * Job post — DRAGGABLE. The Figma frame (488:1332) shows a static list; this
 * story wires the existing `ToggleOptionChat` drag handle (`dragHandleProps`)
 * to a dependency-free reorder controller — pointer drag *and* keyboard:
 *   • Pointer: grab a handle and drag a row up/down.
 *   • Keyboard: focus a handle, Space/Enter to lift, ↑/↓ to move, Space/Enter
 *     to drop, Escape to cancel (reverts to the start position).
 * An `aria-live` region announces each move. Reorder state lives here in the
 * consumer, not in the design-system components (per the `dragHandleProps`
 * contract documented in CLAUDE.md).
 */
type JobBlock = { id: string; label: string; checked: boolean };

const srOnly: React.CSSProperties = {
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

function DraggableJobPost({ initial }: { initial: JobBlock[] }) {
  const [items, setItems] = useState<JobBlock[]>(initial);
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
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        userSelect: draggingId ? "none" : undefined,
      }}
    >
      {items.map((b) => {
        const active = draggingId === b.id || grabbedId === b.id;
        return (
          <ToggleOptionChat
            key={b.id}
            label={b.label}
            checked={b.checked}
            onChange={(checked) =>
              setItems((prev) => prev.map((x) => (x.id === b.id ? { ...x, checked } : x)))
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

export const JobPostDraggable: Story = {
  name: "JobPost (draggable)",
  render: () => (
    <Frame>
      <AgentBlock title="Job Post Blocks" info="Pick which sections the agent writes." defaultOpen>
        <DraggableJobPost initial={JOB_POST_BLOCKS.map((b) => ({ ...b, id: b.label }))} />
      </AgentBlock>
    </Frame>
  ),
};

/**
 * Job post — ADD NEW FIELD (Figma `605:2847`). The rows are the editable
 * `ToggleOptionChat` (click the pen to rename a field in place). The "Add field"
 * button appends a new row already in edit mode (the "start typing" state) and
 * reveals a guidelines `ChatInput` for that field; sending the guidelines closes
 * it. All state lives here in the consumer — AgentBlock just slots the body.
 */
const ADD_FIELD_PLACEHOLDER =
  "Add guidelines to ensure every job post meets your company's standards on this field…";

function JobPostAddFieldDemo() {
  const [fields, setFields] = useState<JobBlock[]>(
    JOB_POST_BLOCKS.map((b) => ({ ...b, id: b.label })),
  );
  const [addingId, setAddingId] = useState<string | null>(null);
  const nextId = useRef(0);

  const addField = () => {
    const id = `new-${nextId.current++}`;
    setFields((prev) => [...prev, { id, label: "", checked: true }]);
    setAddingId(id);
  };

  return (
    <AgentBlock title="Job Post Blocks" info="Pick which sections the agent writes." defaultOpen>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {fields.map((f) => (
          <ToggleOptionChat
            key={f.id}
            editable
            defaultEditing={f.id === addingId}
            label={f.label}
            checked={f.checked}
            onChange={(checked) =>
              setFields((prev) => prev.map((x) => (x.id === f.id ? { ...x, checked } : x)))
            }
            onLabelChange={(label) =>
              setFields((prev) => prev.map((x) => (x.id === f.id ? { ...x, label } : x)))
            }
          />
        ))}
        {addingId && (
          <ChatInput
            hideRecord
            placeholder={ADD_FIELD_PLACEHOLDER}
            tooltips={{ add: "Add files" }}
            onSend={() => setAddingId(null)}
          />
        )}
      </div>
      {/* Figma `605:2861`: the + block is right-aligned with an extra 16px
          (space/5) right padding inside the card's 24px padding. */}
      <div style={{ display: "flex", justifyContent: "flex-end", paddingRight: "var(--space-5)" }}>
        <TooltipTrigger content="Add field" placement="top" size="sm">
          <Button variant="ghost" size="md" iconOnly="add" aria-label="Add field" onClick={addField} />
        </TooltipTrigger>
      </div>
    </AgentBlock>
  );
}

export const JobPostAddField: Story = {
  name: "JobPost (add field)",
  render: () => (
    <Frame>
      <JobPostAddFieldDemo />
    </Frame>
  ),
};

/** Model & data choice — SearchBar + an inline OptionList of model options. */
export const ModelAndData: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Model & Data Choice"
        info="Choose which model processes your data, and where."
        defaultOpen
      >
        <SearchBar placeholder="Search for models" fullWidth />
        <OptionList
          aria-label="Model & data choice"
          sections={MODEL_SECTIONS}
          defaultValue="st-openai"
        />
      </AgentBlock>
    </Frame>
  ),
};

/** Make it yours — a prompt box (ChatInput in prompt mode: no mic, Send disabled
 *  until there's input). */
export const MakeItYours: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Make It Yours"
        info="Add your own instructions and reference material."
        defaultOpen
      >
        <ChatInput hideRecord placeholder={MAKE_IT_YOURS_PLACEHOLDER} tooltips={{ add: "Add files" }} />
      </AgentBlock>
    </Frame>
  ),
};

/** Make it yours — with an uploaded file chip; Send is active because an
 *  attachment is present. */
export const MakeItYoursFileUpload: Story = {
  render: () => (
    <Frame>
      <AgentBlock title="Make It Yours" info="Add your own instructions and reference material." defaultOpen>
        <ChatInput
          hideRecord
          defaultValue="Add these company guidelines"
          placeholder={MAKE_IT_YOURS_PLACEHOLDER}
          tooltips={{ add: "Add files" }}
          attachments={[
            { id: "doc", fileName: "Company guidelines.docx", fileType: "Document", state: "loading", progress: 65 },
          ]}
        />
      </AgentBlock>
    </Frame>
  ),
};

/** Make it yours — uploaded/saved state (Figma "uploaded info" 503:2475): no
 *  input box, just a "Customisation saved" status with Edit + Remove actions. */
export const MakeItYoursSaved: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Make It Yours"
        info="Add your own instructions and reference material."
        defaultOpen
        footer={
          <>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                font: "var(--font-body-xs-size)/var(--font-body-xs-lh) var(--font-sans)",
                color: "var(--color-text-primary)",
              }}
            >
              <span
                style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: "var(--color-button-primary-bg)" }}
                aria-hidden
              />
              Customisation saved
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <TooltipTrigger content="Edit" placement="top" size="sm">
                <Button variant="ghost" size="md" iconOnly="ai-edit" aria-label="Edit customisation" />
              </TooltipTrigger>
              <TooltipTrigger content="Remove" placement="top" size="sm">
                <Button variant="ghost" size="md" iconOnly="erase" aria-label="Remove customisation" />
              </TooltipTrigger>
            </span>
          </>
        }
      />
    </Frame>
  ),
};
