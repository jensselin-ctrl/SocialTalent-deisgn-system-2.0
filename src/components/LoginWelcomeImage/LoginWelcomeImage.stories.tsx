import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoginWelcomeImage } from "./LoginWelcomeImage";

const meta: Meta<typeof LoginWelcomeImage> = {
  title: "Components/LoginWelcomeImage",
  component: LoginWelcomeImage,
  argTypes: {
    headline: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof LoginWelcomeImage>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>LoginWelcomeImage — Playground</h1>
      <LoginWelcomeImage {...args} />
    </main>
  ),
};

export const CustomHeadline: Story = {
  args: { headline: "Train your team. Hire the best." },
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Custom headline</h1>
      <LoginWelcomeImage {...args} />
    </main>
  ),
};
