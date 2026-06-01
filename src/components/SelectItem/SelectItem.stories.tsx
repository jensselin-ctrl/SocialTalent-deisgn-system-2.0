import type { Meta, StoryObj } from "@storybook/react-vite";
import { SelectItem } from "./SelectItem";

const meta: Meta<typeof SelectItem> = {
  title: "Components/SelectItem",
  component: SelectItem,
  args: { type: "check", selected: false },
  argTypes: {
    type: { control: "inline-radio", options: ["check", "radio"] },
    selected: { control: "boolean" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof SelectItem>;

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={{ font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)", margin: "0 0 16px" }}>
        Select item
      </h1>
      <SelectItem {...args} />
    </main>
  ),
};

const cellStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 8,
  padding: 16,
};
const labelStyle: React.CSSProperties = {
  font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
  color: "var(--color-text-secondary)",
};

export const Matrix: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={{ font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)", margin: "0 0 16px" }}>
        All four variants (matches Figma 252:159)
      </h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, max-content)", gap: 16, alignItems: "start" }}>
        <div style={cellStyle}>
          <SelectItem type="check" selected={false} />
          <span style={labelStyle}>Check · Empty</span>
        </div>
        <div style={cellStyle}>
          <SelectItem type="check" selected />
          <span style={labelStyle}>Check · Selected</span>
        </div>
        <div style={cellStyle}>
          <SelectItem type="radio" selected={false} />
          <span style={labelStyle}>Radio · Empty</span>
        </div>
        <div style={cellStyle}>
          <SelectItem type="radio" selected />
          <span style={labelStyle}>Radio · Selected</span>
        </div>
      </div>
    </main>
  ),
};

export const InLabelRow: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={{ font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)", margin: "0 0 16px" }}>
        Composed into a label row
      </h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {[
          { type: "check" as const, selected: false, label: "Enable notifications" },
          { type: "check" as const, selected: true, label: "Subscribe to newsletter" },
          { type: "radio" as const, selected: false, label: "Default theme" },
          { type: "radio" as const, selected: true, label: "Dark theme" },
        ].map((row) => (
          <label
            key={row.label}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
              color: "var(--color-text-primary)",
            }}
          >
            <SelectItem type={row.type} selected={row.selected} />
            {row.label}
          </label>
        ))}
      </div>
    </main>
  ),
};
