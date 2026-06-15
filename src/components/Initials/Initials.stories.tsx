import type { Meta, StoryObj } from "@storybook/react-vite";
import { Initials } from "./Initials";

const meta: Meta<typeof Initials> = {
  title: "Components/Initials",
  component: Initials,
  args: { initials: "SD" },
  argTypes: {
    initials: { control: "text" },
    name: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Initials>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>Initials avatar</h1>
      <Initials {...args} aria-label="Sarah Davies" />
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>States (hover the right-hand avatar)</h1>
      <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
        {(["Default", "Hover"] as const).map((label) => (
          <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <Initials initials="SD" aria-label="Sarah Davies" />
            <span style={{ font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)", color: "var(--color-text-secondary)" }}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </main>
  ),
};

export const FromName: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>Derived from name</h1>
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        {["Sarah Davies", "Cher", "María José García", "alex kim"].map((n) => (
          <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <Initials name={n} aria-label={n} />
            <span style={{ font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)", color: "var(--color-text-secondary)" }}>
              {n}
            </span>
          </div>
        ))}
      </div>
    </main>
  ),
};
