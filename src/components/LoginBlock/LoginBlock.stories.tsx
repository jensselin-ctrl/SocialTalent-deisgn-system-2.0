import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoginBlock } from "./LoginBlock";

const meta: Meta<typeof LoginBlock> = {
  title: "Components/LoginBlock",
  component: LoginBlock,
  args: { title: "Welcome to Cara" },
  argTypes: {
    title: { control: "text" },
    forgotPasswordHref: { control: "text" },
    eulaHref: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof LoginBlock>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 24px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 24 }}>
      <h1 style={h1}>LoginBlock — Playground</h1>
      <LoginBlock
        {...args}
        onSubmit={(email) => console.log("submit", email)}
        onGoogleLogin={() => console.log("google login")}
        onMicrosoftLogin={() => console.log("microsoft login")}
      />
    </main>
  ),
};

export const Default: Story = {
  render: () => (
    <main style={{ padding: 24 }}>
      <h1 style={h1}>Default (empty form — Login button shows sleep state)</h1>
      <LoginBlock />
    </main>
  ),
};
