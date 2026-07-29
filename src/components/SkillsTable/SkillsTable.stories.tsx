import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkillsTable, type SkillsTableLevel, type SkillsTableRow } from "./SkillsTable";
import { Pill } from "../Pill";

const meta: Meta<typeof SkillsTable> = {
  title: "Components/SkillsTable",
  component: SkillsTable,
};
export default meta;

type Story = StoryObj<typeof SkillsTable>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

const LEVELS: SkillsTableLevel[] = [
  { id: "off", label: "Off" },
  { id: "draft_only", label: "Draft only" },
  { id: "do_with_approval", label: "Do with approval" },
  { id: "fully_autonomous", label: "Fully autonomous" },
];

const INTAKE: SkillsTableRow = {
  id: "running-intake-calls",
  name: "Running Intake Calls",
  ariaName: "Running Intake Calls",
  badge: <Pill variant="neutral">Coming soon</Pill>,
  description:
    "When a new req is raised, I run a structured intake session with the hiring manager and capture the decisions as we go.",
  value: "off",
};

/**
 * The Figma pair as authored (`757:801`, Skills header `762:2232` + Skills
 * Block `762:2231`): the AccessTable grammar with four fixed 128px level
 * columns, a 16px `SelectItem` radio centred under each label, "Off" selected.
 */
export const Default: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Task autonomy</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <SkillsTable stage="Plan" levels={LEVELS} rows={[INTAKE]} onChange={() => {}} />
      </div>
    </main>
  ),
};

/** Several rows with live selection — one radio per row, clicking moves the dot. */
export const Interactive: Story = {
  render: function InteractiveStory() {
    const [values, setValues] = useState<Record<string, string>>({
      "running-intake-calls": "off",
      "writing-intake-briefs": "draft_only",
      "pipeline-reporting": "draft_only",
    });
    const rows: SkillsTableRow[] = [
      { ...INTAKE, value: values["running-intake-calls"] },
      {
        id: "writing-intake-briefs",
        name: "Writing Intake Briefs",
        ariaName: "Writing Intake Briefs",
        badge: <Pill variant="neutral">Coming soon</Pill>,
        description:
          "After an intake call, I turn the conversation into a documented brief with clear hiring criteria and share it with the hiring team.",
        value: values["writing-intake-briefs"],
      },
      {
        id: "pipeline-reporting",
        name: "Pipeline Reporting",
        ariaName: "Pipeline Reporting",
        description:
          "On a schedule or when someone asks, I write a pipeline status update for each stakeholder and post it where they already read.",
        value: values["pipeline-reporting"],
      },
    ];
    return (
      <main>
        <h1 style={h1Style}>Task autonomy — interactive</h1>
        <div style={{ width: 1090, maxWidth: "100%" }}>
          <SkillsTable stage="Plan" levels={LEVELS} rows={rows} onChange={(rowId, levelId) => setValues((v) => ({ ...v, [rowId]: levelId }))} />
        </div>
      </main>
    );
  },
};

/**
 * `readOnly` renders the same matrix with non-interactive dots (`role="radio"`
 * + `aria-disabled`) — the viewer-without-edit-rights presentation.
 */
export const ReadOnly: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Task autonomy — read only</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <SkillsTable stage="Plan" levels={LEVELS} rows={[{ ...INTAKE, value: "draft_only" }]} readOnly readOnlyTitle="Org admins set autonomy levels." />
      </div>
    </main>
  ),
};
