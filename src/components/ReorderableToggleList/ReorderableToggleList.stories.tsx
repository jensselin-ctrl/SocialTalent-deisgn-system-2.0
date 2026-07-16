import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReorderableToggleList } from "./ReorderableToggleList";

const meta: Meta<typeof ReorderableToggleList> = {
  title: "Components/ReorderableToggleList",
  component: ReorderableToggleList,
};
export default meta;

type Story = StoryObj<typeof ReorderableToggleList>;

/**
 * The Job Post Blocks panel (Figma `605:2847`, re-pulled 2026-07-15): drag
 * the grip to reorder (commit on drop — rows slide to open a gap at the live
 * target), or focus a grip and use Space/Enter to lift, ↑/↓ to move, Escape
 * to revert; moves are announced via aria-live. Rows are static — the pencil
 * fires `onEditItem` (what editing means is the consumer's call). "Add field"
 * (+, bottom right) appends a static "New block click to edit" row; only
 * user-added rows get the remove X. The "Master instructions" row is
 * `pinned` — no grip (gutter kept so labels align) and rows can't be moved
 * above it.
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
          { id: "Master instructions", label: "Master instructions", on: true, pinned: true },
          { id: "About the company", label: "About the company", on: true },
          { id: "About the role", label: "About the role", on: true },
          { id: "Responsibilities", label: "Responsibilities", on: true },
          { id: "Minimum requirements", label: "Minimum requirements", on: true },
          { id: "Preferred qualifications", label: "Preferred qualifications", on: false },
          { id: "Legal, data privacy and compliance", label: "Legal, data privacy and compliance", on: true },
        ]}
        onEditItem={() => {}}
      />
      <style>{`.story-rtl { display: flex; flex-direction: column; gap: 4px; }`}</style>
    </main>
  ),
};
