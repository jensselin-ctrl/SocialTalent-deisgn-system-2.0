import type { Meta, StoryObj } from "@storybook/react-vite";
import { CountBadge } from "./CountBadge";

const meta: Meta<typeof CountBadge> = {
  title: "Components/CountBadge",
  component: CountBadge,
  args: { count: 9, max: 9 },
  argTypes: {
    count: { control: { type: "number", min: 0, max: 99 } },
    max: { control: { type: "number", min: 1, max: 99 } },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof CountBadge>;

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={{ font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)", margin: "0 0 16px" }}>
        Count badge
      </h1>
      <CountBadge {...args} aria-label={`${args.count} selected`} />
    </main>
  ),
};

export const Scale: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={{ font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)", margin: "0 0 16px" }}>
        Count scale (default max = 9)
      </h1>
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        {[1, 2, 5, 9, 10, 42].map((n) => (
          <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <CountBadge count={n} aria-label={`${n} items`} />
            <span style={{ font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)", color: "var(--color-text-secondary)" }}>
              count = {n}
            </span>
          </div>
        ))}
      </div>
    </main>
  ),
};
