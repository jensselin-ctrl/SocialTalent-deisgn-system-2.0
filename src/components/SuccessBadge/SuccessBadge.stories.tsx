import type { Meta, StoryObj } from "@storybook/react-vite";
import { SuccessBadge } from "./SuccessBadge";

const meta: Meta<typeof SuccessBadge> = {
  title: "Components/SuccessBadge",
  component: SuccessBadge,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof SuccessBadge>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

const captionStyle = {
  font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
  color: "var(--color-text-secondary)",
} as const;

/** Matches the Figma frame (590:1938): emerald circle + 14px check. */
export const Default: Story = {
  render: () => (
    <main style={{ padding: 24 }}>
      <h1 style={headingStyle}>Success badge</h1>
      <SuccessBadge />
    </main>
  ),
};

export const CustomGlyph: Story = {
  render: () => (
    <main style={{ padding: 24 }}>
      <h1 style={headingStyle}>Custom glyph</h1>
      <div style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
        {(["check", "heart", "star-outlined"] as const).map((icon) => (
          <div key={icon} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <SuccessBadge icon={icon} />
            <span style={captionStyle}>{icon}</span>
          </div>
        ))}
      </div>
    </main>
  ),
};
