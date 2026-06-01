import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "./Textarea";

const meta: Meta<typeof Textarea> = {
  title: "Components/Textarea",
  component: Textarea,
  args: {
    label: "Label",
    hint: "Hint text",
    placeholder: "Enter Text Here",
    size: "default",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["compact", "default", "extended"] },
    disabled: { control: "boolean" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Textarea>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};
const wrap: React.CSSProperties = {
  width: 560,
  display: "flex",
  flexDirection: "column",
  gap: 24,
};

const LOREM =
  "Lorem Ipsum is simply dummy text of the printing and typesetting industry. " +
  "Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, " +
  "when an unknown printer took a galley of type and scrambled it to make a type specimen book. " +
  "It has survived not only five centuries, but also the leap into electronic typesetting, " +
  "remaining essentially unchanged.\n\n" +
  "It is a long established fact that a reader will be distracted by the readable content of a page " +
  "when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal " +
  "distribution of letters, as opposed to using 'Content here, content here'.";

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Textarea — Playground</h1>
      <div style={{ width: 560 }}>
        <Textarea {...args} />
      </div>
    </main>
  ),
};

export const Sizes: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Sizes (Figma 266:1116 "Large area" variants)</h1>
      <div style={wrap}>
        <Textarea label="Compact (min-height 60)" hint="Hint text" placeholder="Enter Text Here" size="compact" />
        <Textarea label="Default (min-height 120)" hint="Hint text" placeholder="Enter Text Here" size="default" />
        <Textarea
          label="Extended (fixed 300, internal scroll)"
          hint="Hint text"
          size="extended"
          defaultValue={LOREM}
        />
      </div>
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>States</h1>
      <div style={wrap}>
        <Textarea label="Empty (focus editing)" hint="Hint text" placeholder="Enter Text Here" />
        <Textarea label="Filled" hint="Hint text" defaultValue="Text has been entered" />
        <Textarea label="Disabled" hint="Hint text" defaultValue="Text has been entered" disabled />
      </div>
    </main>
  ),
};

export const Error: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Error state (red hint via `--color-danger-text`)</h1>
      <div style={wrap}>
        <Textarea
          label="Description"
          hint="Description must be at least 20 characters."
          defaultValue="Too short"
          error
        />
      </div>
    </main>
  ),
};
