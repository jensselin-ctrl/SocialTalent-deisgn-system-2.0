import type { Meta, StoryObj } from "@storybook/react-vite";
import { RemoveButton } from "./RemoveButton";

const meta: Meta<typeof RemoveButton> = {
  title: "Components/RemoveButton",
  component: RemoveButton,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof RemoveButton>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

const captionStyle = {
  font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
  color: "var(--color-text-secondary)",
} as const;

export const Playground: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>Remove button (hover for tooltip)</h1>
      <RemoveButton onClick={() => {}} />
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 48 }}>
      <h1 style={headingStyle}>States</h1>
      <div style={{ display: "flex", gap: 64, alignItems: "flex-start" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <RemoveButton onClick={() => {}} />
          <span style={captionStyle}>default</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          {/* Force the hover look + tooltip by hovering in the preview */}
          <RemoveButton onClick={() => {}} />
          <span style={captionStyle}>hover →</span>
        </div>
      </div>
    </main>
  ),
};

export const InFileChip: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>In an uploaded-file chip</h1>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "var(--space-3)",
          padding: "var(--space-3)",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--color-border-default)",
          background: "var(--color-bg-default)",
        }}
      >
        <span style={{ font: "var(--font-body-sm-size) / var(--font-body-sm-lh) var(--font-sans)", color: "var(--color-text-primary)" }}>
          quarterly-report.pdf
        </span>
        <RemoveButton onClick={() => {}} aria-label="Remove quarterly-report.pdf" />
      </div>
    </main>
  ),
};
