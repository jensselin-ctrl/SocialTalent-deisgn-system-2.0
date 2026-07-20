import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { AgentBlockEditing } from "./AgentBlockEditing";

const meta: Meta<typeof AgentBlockEditing> = {
  title: "Components/AgentBlockEditing",
  component: AgentBlockEditing,
  args: {
    title: "Your instructions - Master instructions",
    description:
      "Add your company’s own instructions for the whole playbook. Cara’s tested instructions stay in place, your are added on top and take precedence where they conflict",
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    showBlockTitle: { control: "boolean" },
    submitLabel: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof AgentBlockEditing>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

/**
 * The Figma example (`697:4101`, 628px wide): heading + description, the
 * "Block title" input seeded with "About the role", the empty instructions
 * textarea, and Cancel + "Add and preview" — the primary sits in the sleep
 * state until an input is made in either field (seeded values don't count,
 * which is why the mock shows a filled title with the CTA asleep).
 */
export const Default: Story = {
  render: (args) => (
    <main style={{ maxWidth: 628, background: "var(--color-bg-subtle)", padding: 24 }}>
      <h1 style={headingStyle}>Agent block editing</h1>
      <AgentBlockEditing {...args} defaultBlockTitle="About the role" />
    </main>
  ),
};

/** Add mode: both fields empty, so both placeholders show — the title
 *  input's "Enter your block title here..." default (added 2026-07-20)
 *  alongside the textarea's. */
export const AddMode: Story = {
  args: {
    title: "Add your own block",
    description:
      "Add your own section — you can drag it to wherever it belongs in the post.",
    submitLabel: "Add block",
  },
  render: (args) => (
    <main style={{ maxWidth: 628, background: "var(--color-bg-subtle)", padding: 24 }}>
      <h1 style={headingStyle}>Add mode (empty fields, placeholders visible)</h1>
      <AgentBlockEditing {...args} />
    </main>
  ),
};

/** `showBlockTitle={false}` — the Figma `editTitleInput=false` variant (e.g.
 *  Master instructions, whose name isn't editable). */
export const NoTitleField: Story = {
  render: (args) => (
    <main style={{ maxWidth: 628, background: "var(--color-bg-subtle)", padding: 24 }}>
      <h1 style={headingStyle}>Without block title</h1>
      <AgentBlockEditing {...args} showBlockTitle={false} />
    </main>
  ),
};

/** `showInstructions={false}` — title-only editing (added 2026-07-20): the
 *  rename card for things that are just a name (e.g. a scoring-rubric score
 *  label). The CTA wakes on a title diff alone; submit reports
 *  `instructions: ""`. */
export const TitleOnly: Story = {
  args: {
    title: "Edit score label",
    description: undefined,
    blockTitleLabel: "Score label",
    submitLabel: "Save",
  },
  render: (args) => (
    <main style={{ maxWidth: 628, background: "var(--color-bg-subtle)", padding: 24 }}>
      <h1 style={headingStyle}>Title only (instructions hidden)</h1>
      <AgentBlockEditing {...args} showInstructions={false} defaultBlockTitle="Great" />
    </main>
  ),
};

/** Type in either field to unlock the primary CTA; submit echoes the values. */
export const Interactive: Story = {
  render: (args) => {
    function Demo() {
      const [submitted, setSubmitted] = useState<string | null>(null);
      return (
        <main style={{ maxWidth: 628, background: "var(--color-bg-subtle)", padding: 24 }}>
          <h1 style={headingStyle}>Interactive</h1>
          <AgentBlockEditing
            {...args}
            defaultBlockTitle="About the role"
            onSubmit={({ blockTitle, instructions }) =>
              setSubmitted(`${blockTitle}: ${instructions}`)
            }
            onCancel={() => setSubmitted("cancelled")}
          />
          <p
            role="status"
            style={{
              font: "var(--font-body-xs-size)/var(--font-body-xs-lh) var(--font-sans)",
              color: "var(--color-text-secondary)",
              margin: "12px 0 0",
            }}
          >
            {submitted ?? "Type in either field to enable “Add and preview”."}
          </p>
        </main>
      );
    }
    return <Demo />;
  },
};
