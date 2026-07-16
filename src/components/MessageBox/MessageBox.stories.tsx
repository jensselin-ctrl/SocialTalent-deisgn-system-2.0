import type { Meta, StoryObj } from "@storybook/react-vite";
import { MessageBox } from "./MessageBox";

const meta: Meta<typeof MessageBox> = {
  title: "Components/MessageBox",
  component: MessageBox,
  args: {
    title: "Cara Anthropic",
    children:
      "Playbooks run on your chosen model. Cara supplies the method — your data never leaves your model provider.",
  },
  argTypes: {
    title: { control: "text" },
    children: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof MessageBox>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

/** The Figma example (`696:3877`) — a 286px column; the box fills its container. */
export const Default: Story = {
  render: (args) => (
    <main style={{ padding: 16, maxWidth: 286 }}>
      <h1 style={headingStyle}>Message box</h1>
      <MessageBox {...args} />
    </main>
  ),
};

/** Body-only (no title) and title-only variations. */
export const Variations: Story = {
  render: () => (
    <main style={{ padding: 16, maxWidth: 286, display: "flex", flexDirection: "column", gap: 12 }}>
      <h1 style={headingStyle}>Variations</h1>
      <MessageBox>
        Playbooks run on your chosen model. Cara supplies the method — your data never leaves your
        model provider.
      </MessageBox>
      <MessageBox title="Heads up" />
    </main>
  ),
};
