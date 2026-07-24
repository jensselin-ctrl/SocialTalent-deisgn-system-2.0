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
import { MessageBox } from "../MessageBox";
import { ChatInput } from "../ChatInput";
import { Button } from "../Button";
import { Dropdown, type DropdownOption } from "../Dropdown";
import { PreviewHeader } from "../PreviewHeader";
import { ReorderableToggleList, type ToggleBlock } from "../ReorderableToggleList";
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

const MAKE_IT_YOURS_PLACEHOLDER =
  "Add company guidelines to ensure every job post meets your company's standards…";

/** Collapsed — every block type shares this header (title + info + chevron).
 *  The five closed variants on the Figma frame (re-pulled 2026-07-15): Job
 *  post `488:1326`, Interview types `494:734`, Scoring rubric ("Rubric
 *  optoins") `632:4266`, Model and data choice `696:3922`, Make it yours
 *  `494:952` — same header, different titles. */
export const Closed: Story = {
  render: () => (
    <Frame>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <AgentBlock title="Job post blocks customisation" info="Pick which sections the agent writes." />
        <AgentBlock title="Interview types" info="Pick which interview rounds the agent plans for." />
        <AgentBlock title="Skills assessment instructions" info="Tell the agent how skills are assessed." />
        <AgentBlock title="Typical interview process steps" info="Define the rounds and their lengths." />
        <AgentBlock title="Scoring rubric" info="Define the scoring scale the agent uses." />
        <AgentBlock title="Model and data choice" info="Choose which model processes your data, and where." />
        <AgentBlock title="Make it yours" info="Add your own instructions and reference material." />
      </div>
    </Frame>
  ),
};

/**
 * Job post — opened (Figma `488:1332`, re-pulled 2026-07-15): a pinned
 * "Master instructions" row (no grip, gutter-aligned via `keepHandleGutter`)
 * over the reorderable blocks, every row with the pencil action, and the
 * right-aligned "+" add button below the list.
 */
export const JobPost: Story = {
  render: () => (
    <Frame>
      <AgentBlock title="Job post blocks customisation" info="Pick which sections the agent writes." defaultOpen>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <ToggleOptionChat
            hideDragHandle
            keepHandleGutter
            label="Master instructions"
            defaultChecked
            onEdit={() => {}}
          />
          {JOB_POST_BLOCKS.map((b) => (
            <ToggleOptionChat key={b.label} label={b.label} defaultChecked={b.checked} onEdit={() => {}} />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", paddingRight: "var(--space-5)", width: "100%" }}>
          <TooltipTrigger content="Add field" placement="top" size="sm">
            <Button variant="ghost" size="md" iconOnly="add" aria-label="Add field" onClick={() => {}} />
          </TooltipTrigger>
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
      <AgentBlock title="Job post blocks customisation" info="Pick which sections the agent writes." defaultOpen>
        <DraggableJobPost initial={JOB_POST_BLOCKS.map((b) => ({ ...b, id: b.label }))} />
      </AgentBlock>
    </Frame>
  ),
};

/**
 * Job post — ADD NEW FIELD (Figma `605:2847`, re-pulled 2026-07-15). Rows are
 * static `ToggleOptionChat`s with the pencil action (`onEdit` — what editing
 * means is the consumer's call; the inline-input states and the per-field
 * guidelines `ChatInput` were removed from Figma). "Add field" appends a row
 * titled "New block click to edit" with a remove X. All state lives here in
 * the consumer — AgentBlock just slots the body.
 */
const NEW_BLOCK_LABEL = "New block click to edit";

function JobPostAddFieldDemo() {
  const [fields, setFields] = useState<(JobBlock & { custom?: boolean })[]>(
    JOB_POST_BLOCKS.map((b) => ({ ...b, id: b.label })),
  );
  const nextId = useRef(0);

  const addField = () => {
    const id = `new-${nextId.current++}`;
    setFields((prev) => [...prev, { id, label: NEW_BLOCK_LABEL, checked: true, custom: true }]);
  };

  return (
    <AgentBlock title="Job post blocks customisation" info="Pick which sections the agent writes." defaultOpen>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <ToggleOptionChat
          hideDragHandle
          keepHandleGutter
          label="Master instructions"
          defaultChecked
          onEdit={() => {}}
        />
        {fields.map((f) => (
          <ToggleOptionChat
            key={f.id}
            label={f.label}
            checked={f.checked}
            onChange={(checked) =>
              setFields((prev) => prev.map((x) => (x.id === f.id ? { ...x, checked } : x)))
            }
            onEdit={() => {}}
            onRemove={
              f.custom
                ? () => setFields((prev) => prev.filter((x) => x.id !== f.id))
                : undefined
            }
          />
        ))}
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

/**
 * Interview types (Figma `494:740` opened / `494:734` closed / `629:3253`
 * add-new-field — added 2026-07-08, re-authored from the old "Model & data"
 * symbol; re-pulled 2026-07-15). Rows are the full `ToggleOptionChat` (drag
 * handle + static title + pencil + toggle); the "+" ghost button appends a
 * static "New block click to edit" row **with a remove X** — the inline-edit
 * state and the guidelines `ChatInput` were removed from Figma. All list
 * state lives here in the consumer.
 */
type InterviewRow = { id: string; label: string; checked: boolean; custom?: boolean };

const INTERVIEW_TYPES: InterviewRow[] = [
  { id: "screening", label: "Screening round", checked: true },
  { id: "technical", label: "Technical interview", checked: true },
  { id: "behavioural", label: "Behavioural interview", checked: true },
  { id: "leadership", label: "Leadership interview", checked: true },
  { id: "culture", label: "Culture Add interview", checked: false },
  { id: "roleplay", label: "Roleplay / Presentation interview", checked: true },
  { id: "case", label: "Case interview", checked: true },
];

function InterviewTypesDemo() {
  const [rows, setRows] = useState<InterviewRow[]>(INTERVIEW_TYPES);
  const nextId = useRef(0);

  const addType = () => {
    const id = `new-${nextId.current++}`;
    setRows((prev) => [...prev, { id, label: NEW_BLOCK_LABEL, checked: true, custom: true }]);
  };
  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <AgentBlock
      title="Interview types"
      info="Pick which interview rounds the agent plans for."
      defaultOpen
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <ToggleOptionChat
          hideDragHandle
          keepHandleGutter
          label="Master instructions"
          defaultChecked
          onEdit={() => {}}
        />
        {rows.map((r) => (
          <ToggleOptionChat
            key={r.id}
            label={r.label}
            checked={r.checked}
            onChange={(checked) =>
              setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, checked } : x)))
            }
            onEdit={() => {}}
            onRemove={r.custom ? () => removeRow(r.id) : undefined}
          />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", paddingRight: "var(--space-5)" }}>
        <TooltipTrigger content="Add interview type" placement="top" size="sm">
          <Button
            variant="ghost"
            size="md"
            iconOnly="add"
            aria-label="Add interview type"
            onClick={addType}
          />
        </TooltipTrigger>
      </div>
    </AgentBlock>
  );
}

export const InterviewTypes: Story = {
  render: () => (
    <Frame>
      <InterviewTypesDemo />
    </Frame>
  ),
};

/**
 * Skills assessment instructions (Figma `736:5089` opened / `736:5083`
 * closed — added 2026-07-24). A static, non-reorderable list: every row is
 * handle-less but gutter-aligned (`hideDragHandle` + `keepHandleGutter`,
 * pl-40 in Figma), with the pencil action and toggle. No add button.
 */
const SKILLS_ASSESSMENT_ROWS = [
  "In-interview skill assessment using situational techniques",
  "Technical skills assessed on a separate platform",
  "Skills capability assessed using take-home exercises",
  "Use Cara to build take-home exercises",
  "Use Cara to build live skills assessment scenarios",
];

export const SkillsAssessment: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Skills assessment instructions"
        info="Tell the agent how skills are assessed."
        defaultOpen
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <ToggleOptionChat
            hideDragHandle
            keepHandleGutter
            label="Master instructions"
            defaultChecked
            onEdit={() => {}}
          />
          {SKILLS_ASSESSMENT_ROWS.map((label) => (
            <ToggleOptionChat
              key={label}
              hideDragHandle
              keepHandleGutter
              label={label}
              defaultChecked
              onEdit={() => {}}
            />
          ))}
        </div>
      </AgentBlock>
    </Frame>
  ),
};

/**
 * Typical interview process steps (Figma `736:5418` opened / `736:5412`
 * closed — added 2026-07-24). A pinned "Master instructions" row over
 * reorderable step rows, each carrying the time-indicator `Stepper`
 * ("Interview length … min", label-aligned, arrows step by 5 minutes), plus
 * the right-aligned "+" add button — all via `ReorderableToggleList` with
 * per-item `minutes`.
 */
const PROCESS_STEP_ROWS: ToggleBlock[] = [
  { id: "master", label: "Master instructions", on: true, pinned: true },
  { id: "recruiter", label: "Recruiter screen", on: true, minutes: 20 },
  { id: "hiring-manager", label: "Hiring manager screen", on: true, minutes: 45 },
  { id: "behavioural", label: "Behavioural interview", on: true, minutes: 45 },
  { id: "technical", label: "Technical/skills interview", on: true, minutes: 45 },
  { id: "values", label: "Values/behaviours alignment interview", on: true, minutes: 45 },
  { id: "take-home", label: "Take-home assignment", on: true, minutes: 90 },
  { id: "online", label: "Online assessment", on: true, minutes: 30 },
];

export const InterviewProcessSteps: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Typical interview process steps"
        info="Define the rounds and their lengths."
        defaultOpen
      >
        <ReorderableToggleList
          initial={PROCESS_STEP_ROWS}
          onEditItem={() => {}}
          className="story-process-steps"
        />
        <style>{`.story-process-steps { display: flex; flex-direction: column; gap: 4px; }`}</style>
      </AgentBlock>
    </Frame>
  ),
};

/**
 * Scoring rubric (Figma "Rubric optoins" `632:4272` opened / `632:4266`
 * closed — added 2026-07-08). A "Select number of scoring options" row with
 * the hug rubric-selector `Dropdown` (`632:4067`), then one toggle-less
 * `ToggleOptionChat` row per score 0…N (`hideDragHandle` + `hideToggle` —
 * static label + pencil action only; inline editing was removed from the row
 * component 2026-07-15). Changing the selector grows or trims the list.
 */
const RUBRIC_SCORES: DropdownOption[] = Array.from({ length: 9 }, (_, i) => ({
  value: String(i + 2),
  label: String(i + 2),
}));

const RUBRIC_DEFAULT_LABELS = ["Non existing", "Poor", "Fair", "Good", "Great", "Excellent"];

function ScoringRubricDemo() {
  const [count, setCount] = useState(5);
  const labels: Record<number, string> = Object.fromEntries(
    RUBRIC_DEFAULT_LABELS.map((l, i) => [i, `${i} ${l}`]),
  );

  return (
    <AgentBlock title="Scoring rubric" info="Define the scoring scale the agent uses." defaultOpen>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <span
          style={{
            font: "var(--font-label-default-weight) var(--font-label-default-size)/var(--font-label-default-lh) var(--font-sans)",
            color: "var(--color-text-primary)",
          }}
        >
          Select number of scoring options
        </span>
        <Dropdown
          hug
          label="Number of scoring options"
          options={RUBRIC_SCORES}
          value={[String(count)]}
          onChange={(next) => setCount(Number(next[0]))}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {Array.from({ length: count + 1 }, (_, i) => (
          <ToggleOptionChat
            key={i}
            hideDragHandle
            hideToggle
            label={labels[i] ?? String(i)}
            onEdit={() => {}}
          />
        ))}
      </div>
    </AgentBlock>
  );
}

export const ScoringRubric: Story = {
  render: () => (
    <Frame>
      <ScoringRubricDemo />
    </Frame>
  ),
};

/**
 * Model and data choice (Figma `696:3922` closed / `696:3928` opened —
 * re-added to the Agent blocks frame 2026-07-15 with a NEW body; the old
 * SearchBar + OptionList composition it once specced was retired 2026-07-08).
 * The body is a single full-width `MessageBox` (the "Cara Anthropic" note).
 */
export const ModelAndData: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Model and data choice"
        info="Choose which model processes your data, and where."
        defaultOpen
      >
        <MessageBox title="Cara Anthropic">
          Playbooks run on your chosen model. Cara supplies the method — your data never leaves
          your model provider.
        </MessageBox>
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
        title="Make it yours"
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
      <AgentBlock title="Make it yours" info="Add your own instructions and reference material." defaultOpen>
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
        title="Make it yours"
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

/**
 * Full playbook panels (Figma "Job Post Playbook frame" `569:2234`, added
 * 2026-07-24) — page-level compositions: a `PreviewHeader` agent header
 * ("Header agent" variant — no icon, Saved dot) over `AgentBlock` sections
 * separated by 0.5px hairline dividers, in a 445px white panel.
 */
const panelStyles: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 2,
  width: 445,
  backgroundColor: "var(--color-bg-default)",
};

const Divider = () => (
  <div aria-hidden style={{ width: "100%", borderTop: "0.5px solid var(--color-border-default)" }} />
);

/** Default variant (`569:2068`): Job Post Playbook — header, opened Job post
 *  blocks (pinned Master + reorderable rows + add), opened Model and data. */
export const JobPostPlaybookPanel: Story = {
  render: () => (
    <Frame>
      <div style={panelStyles}>
        <PreviewHeader title="Job Post Playbook" icon={null} status={{ label: "Saved" }} />
        <Divider />
        <AgentBlock
          title="Job post blocks customisation"
          info="Pick which sections the agent writes."
          defaultOpen
        >
          <ReorderableToggleList
            initial={[
              { id: "master", label: "Master instructions", on: true, pinned: true },
              { id: "company", label: "About the company", on: true },
              { id: "role", label: "About the role", on: true },
              { id: "responsibilities", label: "Responsibilities", on: true },
              { id: "minimum", label: "Minimum requirements", on: true },
              { id: "preferred", label: "Preferred qualifications", on: false },
              { id: "legal", label: "Legal, data privacy and compliance", on: true },
            ]}
            onEditItem={() => {}}
            className="story-panel-list"
          />
        </AgentBlock>
        <Divider />
        <AgentBlock
          title="Model and data choice"
          info="Choose which model processes your data, and where."
          defaultOpen
        >
          <MessageBox title="Cara Anthropic">
            Playbooks run on your chosen model. Cara supplies the method — your data never leaves
            your model provider.
          </MessageBox>
        </AgentBlock>
        <style>{`.story-panel-list { display: flex; flex-direction: column; gap: 4px; }`}</style>
      </div>
    </Frame>
  ),
};

/** Variant2 (`629:1985`): Interview guides — header, three closed guide
 *  blocks (no dividers between them), closed Scoring rubric, opened Model
 *  and data. */
export const InterviewGuidesPanel: Story = {
  render: () => (
    <Frame>
      <div style={panelStyles}>
        <PreviewHeader title="Interview guides" icon={null} status={{ label: "Saved" }} />
        <Divider />
        <AgentBlock title="Screening questions" info="Set up the screening question guide." />
        <AgentBlock
          title="Skills assessment instructions"
          info="Tell the agent how skills are assessed."
        />
        <AgentBlock
          title="Typical interview process steps"
          info="Define the rounds and their lengths."
        />
        <Divider />
        <AgentBlock title="Scoring rubric" info="Define the scoring scale the agent uses." />
        <Divider />
        <AgentBlock
          title="Model and data choice"
          info="Choose which model processes your data, and where."
          defaultOpen
        >
          <MessageBox title="Cara Anthropic">
            Playbooks run on your chosen model. Cara supplies the method — your data never leaves
            your model provider.
          </MessageBox>
        </AgentBlock>
      </div>
    </Frame>
  ),
};
