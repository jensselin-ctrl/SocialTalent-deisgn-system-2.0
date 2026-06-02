import type { Meta, StoryObj } from "@storybook/react-vite";
import { CreatePasswordBlock } from "./CreatePasswordBlock";

const meta: Meta<typeof CreatePasswordBlock> = {
  title: "Components/CreatePasswordBlock",
  component: CreatePasswordBlock,
  args: { title: "Create new password" },
  argTypes: {
    title: { control: "text" },
    submitLabel: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof CreatePasswordBlock>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 24px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 24 }}>
      <h1 style={h1}>CreatePasswordBlock — Playground</h1>
      <CreatePasswordBlock
        {...args}
        onSubmit={(p) => console.log("create password", p)}
      />
    </main>
  ),
};

export const Default: Story = {
  render: () => (
    <main style={{ padding: 24 }}>
      <h1 style={h1}>Empty — every rule fails, submit in sleep state</h1>
      <CreatePasswordBlock />
    </main>
  ),
};
