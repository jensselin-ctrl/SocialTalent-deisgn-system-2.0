import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Input } from "./Input";
import { Icon } from "../Icon";

const meta: Meta<typeof Input> = {
  title: "Components/Input",
  component: Input,
  args: {
    label: "Label",
    hint: "Hint text",
    placeholder: "Enter Text Here",
    type: "text",
  },
  argTypes: {
    type: {
      control: "select",
      options: ["text", "email", "password", "tel", "url", "search", "number"],
    },
    disabled: { control: "boolean" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Input>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};
const wrap: React.CSSProperties = {
  width: 360,
  display: "flex",
  flexDirection: "column",
  gap: 24,
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Input — Playground</h1>
      <div style={{ width: 360 }}>
        <Input {...args} />
      </div>
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>States (Figma 266:1116 "Small area")</h1>
      <div style={wrap}>
        <Input label="Empty (focus editing)" hint="Hint text" placeholder="Enter Text Here" />
        <Input label="Filled" hint="Hint text" defaultValue="Text has been entered" />
        <Input label="Disabled" hint="Hint text" defaultValue="Text has been entered" disabled />
      </div>
    </main>
  ),
};

export const Password: Story = {
  render: () => {
    const [value, setValue] = useState("");
    return (
      <main style={{ padding: 16 }}>
        <h1 style={h1}>Password (show / hide / start)</h1>
        <div style={wrap}>
          <Input
            label="Password (start)"
            type="password"
            placeholder="Enter your password here"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <Input
            label="Password (hidden, filled)"
            type="password"
            defaultValue="Passwo1!"
          />
          <Input
            label="Password (disabled)"
            type="password"
            defaultValue="Passwo1!"
            disabled
          />
        </div>
      </main>
    );
  },
};

export const Error: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Error state (red hint via `--color-danger-text`)</h1>
      <div style={wrap}>
        <Input
          label="Email"
          hint="Please enter a valid email address."
          defaultValue="not-an-email"
          error
        />
        <Input
          label="Password"
          hint="Must be at least 8 characters."
          type="password"
          defaultValue="abc"
          error
        />
      </div>
    </main>
  ),
};

export const DropdownTriggerLook: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Dropdown-trigger look (endIcon)</h1>
      <div style={wrap}>
        <Input
          label="Empty"
          placeholder="Enter Text Here"
          endIcon={<Icon name="dropdown-arrow-down" size={16} />}
        />
        <Input
          label="Filled"
          defaultValue="Text has been entered"
          endIcon={<Icon name="dropdown-arrow-down" size={16} />}
        />
        <Input
          label="Disabled"
          defaultValue="Text has been entered"
          disabled
          endIcon={<Icon name="dropdown-arrow-down" size={16} />}
        />
      </div>
    </main>
  ),
};
