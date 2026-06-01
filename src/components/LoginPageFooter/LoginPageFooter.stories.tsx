import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoginPageFooter } from "./LoginPageFooter";

const meta: Meta<typeof LoginPageFooter> = {
  title: "Components/LoginPageFooter",
  component: LoginPageFooter,
  // Stable year for visual-regression-style snapshots.
  args: { year: 2026 },
  argTypes: {
    year: { control: "number" },
    companyName: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof LoginPageFooter>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>LoginPageFooter</h1>
      <LoginPageFooter {...args} />
    </main>
  ),
};

export const CurrentYear: Story = {
  args: { year: undefined },
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Current year (no override)</h1>
      <LoginPageFooter {...args} />
    </main>
  ),
};
