import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SelectRow } from "./SelectRow";

const meta: Meta<typeof SelectRow> = {
  title: "Components/SelectRow",
  component: SelectRow,
  args: { type: "check", children: "Select this option" },
  argTypes: {
    type: { control: "inline-radio", options: ["check", "radio"] },
    disabled: { control: "boolean" },
    defaultChecked: { control: "boolean" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof SelectRow>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Select row</h1>
      <SelectRow {...args} />
    </main>
  ),
};

export const Default: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Default (uncontrolled)</h1>
      <SelectRow>Select this option</SelectRow>
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>States</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <SelectRow>Unchecked</SelectRow>
        <SelectRow defaultChecked>Checked (default)</SelectRow>
        <SelectRow disabled>Disabled, unchecked</SelectRow>
        <SelectRow defaultChecked disabled>Disabled, checked</SelectRow>
      </div>
    </main>
  ),
};

export const CheckboxGroup: Story = {
  render: () => {
    const options = [
      { id: "email", label: "Email notifications" },
      { id: "push", label: "Push notifications" },
      { id: "sms", label: "SMS notifications" },
    ];
    const [picked, setPicked] = useState<Record<string, boolean>>({ email: true });
    return (
      <main style={{ padding: 16 }}>
        <h1 style={h1}>Checkbox group (controlled)</h1>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          <legend style={{ font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)", color: "var(--color-text-secondary)", marginBottom: 4 }}>
            Notifications
          </legend>
          {options.map((opt) => (
            <SelectRow
              key={opt.id}
              checked={!!picked[opt.id]}
              onChange={(c) => setPicked((p) => ({ ...p, [opt.id]: c }))}
            >
              {opt.label}
            </SelectRow>
          ))}
        </fieldset>
        <p style={{ marginTop: 16, font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)" }}>
          <code>{JSON.stringify(picked)}</code>
        </p>
      </main>
    );
  },
};

export const RadioGroup: Story = {
  render: () => {
    const [theme, setTheme] = useState("system");
    return (
      <main style={{ padding: 16 }}>
        <h1 style={h1}>Radio group (single-select via shared name)</h1>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          <legend style={{ font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)", color: "var(--color-text-secondary)", marginBottom: 4 }}>
            Theme
          </legend>
          {[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "Match system" },
          ].map((opt) => (
            <SelectRow
              key={opt.value}
              type="radio"
              name="theme"
              value={opt.value}
              checked={theme === opt.value}
              onChange={() => setTheme(opt.value)}
            >
              {opt.label}
            </SelectRow>
          ))}
        </fieldset>
        <p style={{ marginTop: 16, font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)" }}>
          Selected: <code>{theme}</code>
        </p>
      </main>
    );
  },
};
