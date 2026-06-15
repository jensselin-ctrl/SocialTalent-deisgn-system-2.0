import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Toggle } from "./Toggle";

const meta: Meta<typeof Toggle> = {
  title: "Components/Toggle",
  component: Toggle,
  args: { children: "Enable notifications" },
  argTypes: {
    disabled: { control: "boolean" },
    defaultChecked: { control: "boolean" },
    children: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Toggle>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Toggle</h1>
      <Toggle {...args} />
    </main>
  ),
};

/** Bare switch with no label — matches the Figma symbol. Supply `aria-label`. */
export const NoLabel: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>No label (Figma symbol)</h1>
      <div style={{ display: "flex", gap: 16 }}>
        <Toggle aria-label="Off state" />
        <Toggle aria-label="On state" defaultChecked />
      </div>
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>States</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Toggle>Off</Toggle>
        <Toggle defaultChecked>On (default)</Toggle>
        <Toggle disabled>Disabled, off</Toggle>
        <Toggle defaultChecked disabled>
          Disabled, on
        </Toggle>
      </div>
    </main>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [on, setOn] = useState(false);
    return (
      <main style={{ padding: 16 }}>
        <h1 style={h1}>Controlled</h1>
        <Toggle checked={on} onChange={(c) => setOn(c)}>
          Dark mode
        </Toggle>
        <p
          style={{
            marginTop: 16,
            font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
          }}
        >
          State: <code>{on ? "on" : "off"}</code>
        </p>
      </main>
    );
  },
};

export const SettingsGroup: Story = {
  render: () => {
    const options = [
      { id: "email", label: "Email notifications" },
      { id: "push", label: "Push notifications" },
      { id: "sms", label: "SMS notifications" },
    ];
    const [picked, setPicked] = useState<Record<string, boolean>>({ email: true });
    return (
      <main style={{ padding: 16 }}>
        <h1 style={h1}>Settings group (controlled)</h1>
        <fieldset
          style={{
            border: 0,
            padding: 0,
            margin: 0,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <legend
            style={{
              font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
              color: "var(--color-text-secondary)",
              marginBottom: 4,
            }}
          >
            Notifications
          </legend>
          {options.map((opt) => (
            <Toggle
              key={opt.id}
              checked={!!picked[opt.id]}
              onChange={(c) => setPicked((p) => ({ ...p, [opt.id]: c }))}
            >
              {opt.label}
            </Toggle>
          ))}
        </fieldset>
      </main>
    );
  },
};
