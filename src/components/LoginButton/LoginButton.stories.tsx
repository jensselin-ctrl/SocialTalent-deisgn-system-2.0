import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoginButton, LOGIN_PROVIDERS } from "./LoginButton";
import { iconNames } from "../../Icons/names.generated";

const meta: Meta<typeof LoginButton> = {
  title: "Components/LoginButton",
  component: LoginButton,
  args: { provider: "google" },
  argTypes: {
    provider: {
      control: "inline-radio",
      options: [undefined, ...Object.keys(LOGIN_PROVIDERS)],
    },
    icon: { control: "select", options: [undefined, ...iconNames] as unknown as string[] },
    disabled: { control: "boolean" },
  },
};
export default meta;

type Story = StoryObj<typeof LoginButton>;

export const Playground: Story = {};

export const Google: Story = { args: { provider: "google" } };
export const Microsoft: Story = { args: { provider: "microsoft" } };

export const HoverPreview: Story = {
  args: { provider: "google" },
  parameters: { pseudo: { hover: true } },
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 360 }}>
      <LoginButton {...args} />
      <LoginButton
        {...args}
        // simulate the hover by applying brand-subtle bg directly
        style={{ backgroundColor: "var(--bg-brand-subtle)" }}
      />
    </div>
  ),
};

export const CustomLabel: Story = {
  args: { icon: "microsoft", children: "Sign in with Microsoft 365" },
  argTypes: { provider: { table: { disable: true } } },
};

export const AllProviders: Story = {
  argTypes: {
    provider: { table: { disable: true } },
    icon: { table: { disable: true } },
  },
  render: () => (
    <main style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 360 }}>
      <h1
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--font-h3-size)",
          lineHeight: "var(--font-h3-lh)",
          fontWeight: 600,
          margin: 0,
          color: "var(--text-primary)",
        }}
      >
        Continue with…
      </h1>
      {(Object.keys(LOGIN_PROVIDERS) as Array<keyof typeof LOGIN_PROVIDERS>).map((p) => (
        <LoginButton key={p} provider={p} />
      ))}
    </main>
  ),
};
