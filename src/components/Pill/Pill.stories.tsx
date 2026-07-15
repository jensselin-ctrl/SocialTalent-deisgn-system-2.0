import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pill } from "./Pill";

const meta: Meta<typeof Pill> = {
  title: "Components/Pill",
  component: Pill,
};
export default meta;

type Story = StoryObj<typeof Pill>;

/**
 * The three pill variants (Figma "Pill" `674:3381`): `neutral` for muted
 * status, `brand` (emerald → lime in dark) for highlights, `strong`
 * (forest → pistache in dark) for high emphasis. Pills hug their content —
 * 8/2 padding, full radius, body/xs text.
 */
export const Variants: Story = {
  render: () => (
    <main>
      <h1
        style={{
          fontFamily: "var(--font-family-body)",
          fontSize: "var(--font-size-lg)",
          fontWeight: "var(--font-weight-demibold)",
          color: "var(--color-text-primary)",
          marginBottom: 24,
        }}
      >
        Pill variants
      </h1>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Pill variant="neutral">Coming soon</Pill>
        <Pill variant="brand">Live</Pill>
        <Pill variant="strong">Next</Pill>
      </div>
    </main>
  ),
};
