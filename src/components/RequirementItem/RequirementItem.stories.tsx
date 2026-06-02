import type { Meta, StoryObj } from "@storybook/react-vite";
import { RequirementItem } from "./RequirementItem";

const meta: Meta<typeof RequirementItem> = {
  title: "Components/RequirementItem",
  component: RequirementItem,
  args: {
    met: false,
    children: "At least 8 characters long",
  },
  argTypes: {
    met: { control: "boolean" },
    children: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof RequirementItem>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

const h2: React.CSSProperties = {
  font: "var(--font-label-sm-size) / var(--font-label-sm-lh) var(--font-sans)",
  margin: "16px 0 8px",
  color: "var(--color-text-secondary)",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>RequirementItem</h1>
      <RequirementItem {...args} />
    </main>
  ),
};

export const BothStates: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>RequirementItem — both states</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <RequirementItem>At least 8 characters long</RequirementItem>
        <RequirementItem met>At least 8 characters long</RequirementItem>
      </div>
    </main>
  ),
};

export const PasswordChecklist: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Example: password requirements</h1>
      <h2 style={h2}>Live-validating four common rules</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <RequirementItem met>At least 8 characters long</RequirementItem>
        <RequirementItem met>Contains a number</RequirementItem>
        <RequirementItem>Contains a symbol</RequirementItem>
        <RequirementItem>Contains an uppercase letter</RequirementItem>
      </div>
    </main>
  ),
};
