import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ToggleOptionChat } from "./ToggleOptionChat";

const meta: Meta<typeof ToggleOptionChat> = {
  title: "Components/ToggleOptionChat",
  component: ToggleOptionChat,
  args: { label: "Legal, data privacy and compliance" },
  argTypes: {
    label: { control: "text" },
    checked: { control: "boolean" },
    disabled: { control: "boolean" },
    hideDragHandle: { control: "boolean" },
  },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 400, padding: 16 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ToggleOptionChat>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

export const Playground: Story = {
  render: (args) => (
    <main>
      <h1 style={headingStyle}>Toggle option (chat)</h1>
      <ToggleOptionChat {...args} defaultChecked={false} />
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h1 style={headingStyle}>States</h1>
      <ToggleOptionChat label="Legal, data privacy and compliance" defaultChecked={false} />
      <ToggleOptionChat label="Diversity, equity and inclusion" defaultChecked />
      <ToggleOptionChat label="No drag handle" defaultChecked hideDragHandle />
      <ToggleOptionChat label="Disabled option" disabled />
    </main>
  ),
};

export const List: Story = {
  render: () => {
    function Demo() {
      const [opts, setOpts] = useState([
        { id: "legal", label: "Legal, data privacy and compliance", on: true },
        { id: "dei", label: "Diversity, equity and inclusion", on: false },
        { id: "tone", label: "Tone of voice", on: true },
      ]);
      return (
        <main style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={headingStyle}>A list of options</h1>
          {opts.map((o) => (
            <ToggleOptionChat
              key={o.id}
              label={o.label}
              checked={o.on}
              onChange={(next) =>
                setOpts((prev) => prev.map((p) => (p.id === o.id ? { ...p, on: next } : p)))
              }
            />
          ))}
        </main>
      );
    }
    return <Demo />;
  },
};
