import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReorderableToggleList } from "./ReorderableToggleList";

const meta: Meta<typeof ReorderableToggleList> = {
  title: "Components/ReorderableToggleList",
  component: ReorderableToggleList,
};
export default meta;

type Story = StoryObj<typeof ReorderableToggleList>;

/**
 * The Job Post Blocks panel (Figma `605:2847`): drag the grip to reorder
 * (commit on drop — rows slide to open a gap at the live target), or focus a
 * grip and use Space/Enter to lift, ↑/↓ to move, Escape to revert; moves are
 * announced via aria-live. The edit pen renames a row in place. "Add field"
 * (+, bottom right) appends a row in edit mode and opens the per-field
 * guidelines input; only user-added rows get the remove X.
 */
export const JobPostBlocks: Story = {
  render: () => (
    <main style={{ maxWidth: 430, display: "flex", flexDirection: "column", gap: 20 }}>
      <h1
        style={{
          margin: 0,
          fontFamily: "var(--font-family-body)",
          fontSize: "var(--font-size-lg)",
          fontWeight: "var(--font-weight-demibold)",
          color: "var(--color-text-primary)",
        }}
      >
        Job Post Blocks
      </h1>
      <ReorderableToggleList
        className="story-rtl"
        initial={[
          { id: "About the company", label: "About the company", on: true },
          { id: "About the role", label: "About the role", on: true },
          { id: "Responsibilities", label: "Responsibilities", on: true },
          { id: "Minimum requirements", label: "Minimum requirements", on: true },
          { id: "Preferred qualifications", label: "Preferred qualifications", on: false },
          { id: "Legal, data privacy and compliance", label: "Legal, data privacy and compliance", on: true },
        ]}
      />
      <style>{`.story-rtl { display: flex; flex-direction: column; gap: 4px; }`}</style>
    </main>
  ),
};
