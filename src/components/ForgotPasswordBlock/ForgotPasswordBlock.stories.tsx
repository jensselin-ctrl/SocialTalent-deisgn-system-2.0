import type { Meta, StoryObj } from "@storybook/react-vite";
import { ForgotPasswordBlock } from "./ForgotPasswordBlock";

const meta: Meta<typeof ForgotPasswordBlock> = {
  title: "Components/ForgotPasswordBlock",
  component: ForgotPasswordBlock,
  args: { title: "Forgot your password?" },
  argTypes: { title: { control: "text" } },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof ForgotPasswordBlock>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 24px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 24 }}>
      <h1 style={h1}>ForgotPasswordBlock — Playground</h1>
      <ForgotPasswordBlock
        {...args}
        onSubmit={(email) => console.log("request new password for", email)}
        onGoBack={() => console.log("go back")}
      />
    </main>
  ),
};

export const Default: Story = {
  render: () => (
    <main style={{ padding: 24 }}>
      <h1 style={h1}>Default (empty form — submit shows sleep state)</h1>
      <ForgotPasswordBlock />
    </main>
  ),
};
