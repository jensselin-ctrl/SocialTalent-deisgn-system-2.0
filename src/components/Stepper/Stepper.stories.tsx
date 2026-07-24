import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Stepper } from "./Stepper";

const meta: Meta<typeof Stepper> = {
  title: "Components/Stepper",
  component: Stepper,
  args: {
    defaultValue: 200,
    step: 5,
  },
  argTypes: {
    step: { control: "number" },
    min: { control: "number" },
    max: { control: "number" },
    disabled: { control: "boolean" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Stepper>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Stepper — Playground</h1>
      <Stepper {...args} aria-label="Value" />
    </main>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState(200);
    return (
      <main style={{ padding: 16 }}>
        <h1 style={h1}>Controlled — arrows step by 5</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Stepper value={value} onChange={setValue} aria-label="Value" />
          <span style={{ font: "var(--font-body-sm-size) / var(--font-body-sm-lh) var(--font-sans)" }}>
            Current value: {value}
          </span>
        </div>
      </main>
    );
  },
};

export const Bounded: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Bounded (min 0, max 100, step 5)</h1>
      <Stepper defaultValue={95} min={0} max={100} aria-label="Percentage" />
    </main>
  ),
};

export const Disabled: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Disabled</h1>
      <Stepper defaultValue={200} disabled aria-label="Value" />
    </main>
  ),
};
